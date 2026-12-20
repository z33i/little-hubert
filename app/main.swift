// Little Hubert: a small Mac window around the game in Resources/web.
// The game sends its save as text; it is stored in ~/Library/Application Support/LittleHubert/save.json.
import Cocoa
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKScriptMessageHandler {
    private var window: NSWindow!
    private var web: WKWebView!

    private let saveURL: URL = {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent("LittleHubert/save.json")
    }()

    func applicationDidFinishLaunching(_ notification: Notification) {
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self, name: "save")
        if let data = try? Data(contentsOf: saveURL),
           (try? JSONSerialization.jsonObject(with: data)) != nil,
           let json = String(data: data, encoding: .utf8) {
            let script = WKUserScript(source: "window.__SAVE__ = \(json);", injectionTime: .atDocumentStart, forMainFrameOnly: true)
            config.userContentController.addUserScript(script)
        }

        web = WKWebView(frame: .zero, configuration: config)
        web.allowsMagnification = false

        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 800),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "Little Hubert"
        window.contentMinSize = NSSize(width: 900, height: 600)
        window.collectionBehavior = [.fullScreenPrimary]
        window.contentView = web
        window.delegate = self
        window.center()
        window.setFrameAutosaveName("LittleHubertWindow")
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(web)

        let folder = Bundle.main.resourceURL!.appendingPathComponent("web")
        web.loadFileURL(folder.appendingPathComponent("index.html"), allowingReadAccessTo: folder)
        NSApp.activate(ignoringOtherApps: true)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let json = message.body as? String else { return }
        do {
            try FileManager.default.createDirectory(at: saveURL.deletingLastPathComponent(), withIntermediateDirectories: true)
            try Data(json.utf8).write(to: saveURL, options: .atomic)
        } catch {
            NSLog("Little Hubert could not save: \(error)")
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    // Save once more before quitting.
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        var answered = false
        let finish = { if !answered { answered = true; sender.reply(toApplicationShouldTerminate: true) } }
        web.evaluateJavaScript("saveGame(); 1") { _, _ in DispatchQueue.main.asyncAfter(deadline: .now() + 0.1, execute: finish) }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5, execute: finish)
        return .terminateLater
    }
}

func buildMenu() -> NSMenu {
    let bar = NSMenu()
    let appItem = NSMenuItem(), windowItem = NSMenuItem()
    bar.addItem(appItem); bar.addItem(windowItem)
    let app = NSMenu()
    app.addItem(withTitle: "About Little Hubert", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
    app.addItem(.separator())
    app.addItem(withTitle: "Hide Little Hubert", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    app.addItem(withTitle: "Quit Little Hubert", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    appItem.submenu = app
    let win = NSMenu(title: "Window")
    win.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
    let full = win.addItem(withTitle: "Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
    full.keyEquivalentModifierMask = [.command, .control]
    win.addItem(withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    windowItem.submenu = win
    return bar
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.mainMenu = buildMenu()
app.run()
