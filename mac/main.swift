import Cocoa
import WebKit

let adres = URL(string: "https://youngnaslilklex.github.io/moje-zycie/")!

final class App: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate {
    var okno: NSWindow!
    var web: WKWebView!
    var probaOffline = false

    func applicationDidFinishLaunching(_ n: Notification) {
        menu()
        let k = WKWebViewConfiguration()
        k.websiteDataStore = .default()
        web = WKWebView(frame: .zero, configuration: k)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.underPageBackgroundColor = .black

        okno = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1240, height: 840),
                        styleMask: [.titled, .closable, .miniaturizable, .resizable],
                        backing: .buffered, defer: false)
        okno.title = "Moje Życie"
        okno.titlebarAppearsTransparent = true
        okno.titleVisibility = .hidden
        okno.backgroundColor = .black
        okno.appearance = NSAppearance(named: .darkAqua)
        okno.minSize = NSSize(width: 380, height: 560)
        okno.isReleasedWhenClosed = false
        okno.contentView = web
        okno.center()
        okno.setFrameAutosaveName("MojeZycie")
        okno.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        wczytaj()
    }

    @objc func wczytaj() {
        probaOffline = false
        web.load(URLRequest(url: adres, cachePolicy: .reloadRevalidatingCacheData, timeoutInterval: 10))
    }

    // Bez internetu otwiera ostatnio pobraną wersję.
    func webView(_ w: WKWebView, didFailProvisionalNavigation nav: WKNavigation!, withError e: Error) {
        if (e as NSError).code == NSURLErrorCancelled || probaOffline { return }
        probaOffline = true
        w.load(URLRequest(url: adres, cachePolicy: .returnCacheDataElseLoad, timeoutInterval: 10))
    }

    // W oknie zostaje tylko aplikacja, inne adresy otwiera przeglądarka.
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url else { decisionHandler(.cancel); return }
        if u.host == adres.host || u.scheme == "about" { decisionHandler(.allow); return }
        if u.scheme == "https" { NSWorkspace.shared.open(u) }
        decisionHandler(.cancel)
    }

    func applicationShouldHandleReopen(_ s: NSApplication, hasVisibleWindows v: Bool) -> Bool {
        okno.makeKeyAndOrderFront(nil)
        return true
    }

    func menu() {
        let pasek = NSMenu()
        func dodaj(_ tytul: String, _ poz: [(String, Selector, String)]) {
            let m = NSMenu(title: tytul)
            for (t, s, k) in poz { m.addItem(withTitle: t, action: s, keyEquivalent: k) }
            let i = NSMenuItem()
            i.submenu = m
            pasek.addItem(i)
        }
        dodaj("Moje Życie", [("Odśwież", #selector(wczytaj), "r"),
                             ("Ukryj", #selector(NSApplication.hide(_:)), "h"),
                             ("Zakończ", #selector(NSApplication.terminate(_:)), "q")])
        dodaj("Edycja", [("Cofnij", Selector(("undo:")), "z"),
                         ("Ponów", Selector(("redo:")), "Z"),
                         ("Wytnij", #selector(NSText.cut(_:)), "x"),
                         ("Kopiuj", #selector(NSText.copy(_:)), "c"),
                         ("Wklej", #selector(NSText.paste(_:)), "v"),
                         ("Zaznacz wszystko", #selector(NSText.selectAll(_:)), "a")])
        dodaj("Okno", [("Minimalizuj", #selector(NSWindow.performMiniaturize(_:)), "m"),
                       ("Zamknij", #selector(NSWindow.performClose(_:)), "w")])
        NSApp.mainMenu = pasek
    }
}

let app = NSApplication.shared
let delegat = App()
app.delegate = delegat
app.setActivationPolicy(.regular)
app.run()
