import Cocoa
import EventKit
import WebKit

let adres = URL(string: "https://youngnaslilklex.github.io/moje-zycie/")!

// Uruchomienie z --kalendarz (robi to macOS o stałych porach): bez okna, tylko pobranie kalendarza.
let wTle = CommandLine.arguments.contains("--kalendarz")
let sygnal = Notification.Name("io.github.youngnaslilklex.mojezycie.kalendarz")

func dziennik(_ t: String) { FileHandle.standardError.write("\(Date()) kalendarz: \(t)\n".data(using: .utf8)!) }

final class App: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate {
    var okno: NSWindow!
    var web: WKWebView!
    var probaOffline = false
    let magazyn = EKEventStore()
    var oknoPokazane = false
    var gotowa = false
    var odliczanie: Timer?

    func applicationDidFinishLaunching(_ n: Notification) {
        if wTle && !mamZgode() { dziennik("brak zgody, otwórz raz Moje Życie"); exit(0) }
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
        wczytaj()

        NotificationCenter.default.addObserver(self, selector: #selector(kalendarzZaChwile), name: .EKEventStoreChanged, object: magazyn)
        DistributedNotificationCenter.default().addObserver(self, selector: #selector(kalendarzZaChwile), name: sygnal, object: nil)
        Timer.scheduledTimer(timeInterval: 1800, target: self, selector: #selector(kalendarzZaChwile), userInfo: nil, repeats: true)
        if wTle {
            DispatchQueue.main.asyncAfter(deadline: .now() + 180) { self.koniecWTle("przekroczony czas") }
        } else { pokazOkno() }
    }

    func pokazOkno() {
        oknoPokazane = true
        NSApp.setActivationPolicy(.regular)
        okno.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    // MARK: Kalendarz Apple (tylko odczyt)

    func mamZgode() -> Bool {
        let s = EKEventStore.authorizationStatus(for: .event)
        if #available(macOS 14.0, *) { return s == .fullAccess }
        return s == .authorized
    }

    func webView(_ w: WKWebView, didFinish nav: WKNavigation!) {
        gotowa = true
        if mamZgode() { kalendarzZaChwile(); return }
        if wTle { return }
        let po: (Bool, Error?) -> Void = { ok, _ in
            DispatchQueue.main.async {
                if ok { self.magazyn.reset(); self.kalendarzZaChwile() } else { self.brakZgody() }
            }
        }
        if #available(macOS 14.0, *) { magazyn.requestFullAccessToEvents(completion: po) }
        else { magazyn.requestAccess(to: .event, completion: po) }
    }

    func brakZgody() {
        web.callAsyncJavaScript("window.MZ&&MZ.kalendarzBrak&&MZ.kalendarzBrak(t)",
            arguments: ["t": "Brak dostępu do kalendarza. Włącz go na Macu: Ustawienia systemowe > Prywatność i ochrona > Kalendarze > Moje Życie."],
            in: nil, in: .page) { _ in }
    }

    // Najpierw prosi iCloud o świeże dane, potem chwilę czeka, aż dojdą.
    @objc func kalendarzZaChwile() {
        guard gotowa, mamZgode() else { return }
        if odliczanie == nil { magazyn.refreshSourcesIfNecessary() }
        odliczanie?.invalidate()
        odliczanie = Timer.scheduledTimer(withTimeInterval: wTle && !oknoPokazane ? 25 : 6, repeats: false) { _ in
            self.odliczanie = nil
            self.wyslijKalendarz()
        }
    }

    func wyslijKalendarz() {
        let kal = Calendar(identifier: .gregorian)
        let dzis = kal.startOfDay(for: Date())
        let od = kal.date(byAdding: .day, value: -((kal.component(.weekday, from: dzis) + 5) % 7), to: dzis)!
        let doo = kal.date(byAdding: .day, value: 36, to: dzis)!
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.calendar = kal
        f.dateFormat = "yyyy-MM-dd'T'HH:mm"
        let lista = magazyn.events(matching: magazyn.predicateForEvents(withStart: od, end: doo, calendars: nil))
        let ev: [[String: Any]] = lista.compactMap { e in
            guard e.status != .canceled, let s = e.startDate, let k = e.endDate else { return nil }
            var w: [String: Any] = ["t": e.title ?? "", "s": f.string(from: s), "e": f.string(from: k)]
            if e.isAllDay {
                w["a"] = 1
                w["s"] = String(f.string(from: s).prefix(10))
                w["e"] = String(f.string(from: max(s, k.addingTimeInterval(-1))).prefix(10))
            }
            if let p = e.location, !p.isEmpty { w["p"] = p }
            return w
        }
        web.callAsyncJavaScript("return window.MZ&&MZ.kalendarz?await MZ.kalendarz({pob:pob,ev:ev}):'stara-strona'",
            arguments: ["pob": f.string(from: Date()), "ev": ev], in: nil, in: .page) { r in
            let t: String
            switch r {
            case .success(let v): t = "\(v)"
            case .failure(let e): t = "błąd: \(e.localizedDescription)"
            }
            dziennik("\(ev.count) wydarzeń, \(t)")
            self.koniecWTle(nil)
        }
    }

    func koniecWTle(_ powod: String?) {
        guard wTle, !oknoPokazane else { return }
        if let p = powod { dziennik(p) }
        exit(0)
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
        pokazOkno()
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

// Gdy aplikacja już działa, tylko daje jej znać i kończy.
if wTle, NSRunningApplication.runningApplications(withBundleIdentifier: Bundle.main.bundleIdentifier ?? "").contains(where: { $0.processIdentifier != getpid() }) {
    DistributedNotificationCenter.default().postNotificationName(sygnal, object: nil, userInfo: nil, deliverImmediately: true)
    dziennik("aplikacja działa, przekazane")
    exit(0)
}

let app = NSApplication.shared
let delegat = App()
app.delegate = delegat
app.setActivationPolicy(wTle ? .accessory : .regular)
app.run()
