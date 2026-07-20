import AppKit
import Foundation
import WebKit

@MainActor
final class SnapshotController: NSObject, WKNavigationDelegate {
    private let webView: WKWebView
    private let window: NSWindow
    private let outputURL: URL
    private let progress: Int
    private let capturePage: Bool

    init(
        url: URL,
        outputURL: URL,
        width: Int,
        height: Int,
        progress: Int,
        capturePage: Bool
    ) {
        self.outputURL = outputURL
        self.progress = progress
        self.capturePage = capturePage

        let configuration = WKWebViewConfiguration()
        configuration.preferences.setValue(true, forKey: "developerExtrasEnabled")

        let frame = CGRect(x: 0, y: 0, width: width, height: height)
        self.webView = WKWebView(frame: frame, configuration: configuration)
        self.window = NSWindow(
            contentRect: frame,
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )

        super.init()
        window.contentView = webView
        window.orderFrontRegardless()
        webView.navigationDelegate = self
        webView.load(URLRequest(url: url))
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let setup = """
        (() => {
          const play = document.querySelector('#play-button');
          if (play?.getAttribute('aria-pressed') === 'true') play.click();
          const scrubber = document.querySelector('#time-scrubber');
          scrubber.value = '\(progress)';
          scrubber.dispatchEvent(new Event('input', { bubbles: true }));
          scrubber.dispatchEvent(new Event('change', { bubbles: true }));
          const canvas = document.querySelector('#world-canvas');
          const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
          window.__worldCapture = null;
          setTimeout(() => requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              const width = canvas.width;
              const height = canvas.height;
              const pixels = new Uint8Array(width * height * 4);
              gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
              const flipped = new Uint8ClampedArray(pixels.length);
              const rowSize = width * 4;
              for (let row = 0; row < height; row += 1) {
                const source = row * rowSize;
                const destination = (height - row - 1) * rowSize;
                flipped.set(pixels.subarray(source, source + rowSize), destination);
              }
              const sourceCanvas = document.createElement('canvas');
              sourceCanvas.width = width;
              sourceCanvas.height = height;
              sourceCanvas.getContext('2d').putImageData(
                new ImageData(flipped, width, height),
                0,
                0
              );
              const outputCanvas = document.createElement('canvas');
              outputCanvas.width = Math.round(canvas.clientWidth);
              outputCanvas.height = Math.round(canvas.clientHeight);
              outputCanvas.getContext('2d').drawImage(
                sourceCanvas,
                0,
                0,
                outputCanvas.width,
                outputCanvas.height
              );
              window.__worldCapture = outputCanvas.toDataURL('image/png');
            });
          }), 1800);
          return {
            ready: document.readyState,
            renderer: gl ? 'webgl' : 'fallback',
            rendererState: canvas.dataset.renderer,
            rendererError: canvas.dataset.rendererError || null,
            width: canvas.width,
            height: canvas.height,
            error: gl ? gl.getError() : null
          };
        })();
        """

        webView.evaluateJavaScript(setup) { result, error in
            if let error {
                self.fail("JavaScript setup failed: \(error)")
                return
            }
            if let result {
                print(result)
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 5.0) {
                self.capture()
            }
        }
    }

    func webView(
        _ webView: WKWebView,
        didFail navigation: WKNavigation!,
        withError error: Error
    ) {
        fail("Navigation failed: \(error)")
    }

    func webView(
        _ webView: WKWebView,
        didFailProvisionalNavigation navigation: WKNavigation!,
        withError error: Error
    ) {
        fail("Navigation failed: \(error)")
    }

    private func capture() {
        if capturePage {
            capturePageSnapshot()
            return
        }

        webView.evaluateJavaScript("window.__worldCapture") { result, error in
            if
                error == nil,
                let dataURL = result as? String,
                let comma = dataURL.firstIndex(of: ","),
                let png = Data(base64Encoded: String(dataURL[dataURL.index(after: comma)...]))
            {
                do {
                    try png.write(to: self.outputURL)
                    print(self.outputURL.path)
                    NSApplication.shared.terminate(nil)
                    return
                } catch {
                    self.fail("Could not write WebGL capture: \(error)")
                    return
                }
            }
            self.capturePageSnapshot()
        }
    }

    private func capturePageSnapshot() {
        let configuration = WKSnapshotConfiguration()
        configuration.rect = webView.bounds
        webView.takeSnapshot(with: configuration) { image, error in
            if let error {
                self.fail("Snapshot failed: \(error)")
                return
            }
            guard
                let image,
                let tiff = image.tiffRepresentation,
                let bitmap = NSBitmapImageRep(data: tiff),
                let png = bitmap.representation(using: .png, properties: [:])
            else {
                self.fail("Snapshot produced no image data.")
                return
            }

            do {
                try png.write(to: self.outputURL)
                print(self.outputURL.path)
                NSApplication.shared.terminate(nil)
            } catch {
                self.fail("Could not write snapshot: \(error)")
            }
        }
    }

    private func fail(_ message: String) {
        if let data = "\(message)\n".data(using: .utf8) {
            FileHandle.standardError.write(data)
        }
        NSApplication.shared.terminate(nil)
    }
}

let arguments = CommandLine.arguments
guard arguments.count >= 4 else {
    fatalError("Usage: webkit_snapshot.swift URL OUTPUT.png PROGRESS [WIDTH HEIGHT] [page]")
}

guard let pageURL = URL(string: arguments[1]) else {
    fatalError("Invalid page URL.")
}

let outputURL = URL(fileURLWithPath: arguments[2])
let progress = Int(arguments[3]) ?? 1000
let width = arguments.count > 4 ? Int(arguments[4]) ?? 1440 : 1440
let height = arguments.count > 5 ? Int(arguments[5]) ?? 900 : 900
let capturePage = arguments.count > 6 && arguments[6] == "page"

MainActor.assumeIsolated {
    let app = NSApplication.shared
    app.setActivationPolicy(.accessory)
    app.activate(ignoringOtherApps: false)
    let controller = SnapshotController(
        url: pageURL,
        outputURL: outputURL,
        width: width,
        height: height,
        progress: progress,
        capturePage: capturePage
    )
    withExtendedLifetime(controller) {
        app.run()
    }
}
