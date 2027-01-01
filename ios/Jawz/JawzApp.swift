// Amity Island for iPhone and iPad (JAWZ until Christmas 2026, and still so in the names of these files): the web page, bundled whole and run
// in a full-screen web view. The page's files (index.html, src/, assets/) are copied in at build time (the "Bundle the page" phase) and handed
// out by Files.swift. Nothing has to be fetched from anywhere, so she lives on the device and needs no signal. Only if you share the tank with your other
// devices do her books travel: through your iCloud (Cloud.swift), and to a browser through a locked mailbox (Box.swift).
import SwiftUI

@main
struct JawzApp: App {
    @UIApplicationDelegateAdaptor(Doorman.self) private var door
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            ZStack {
                Color("Dark").ignoresSafeArea()
                TankView().ignoresSafeArea()                      // the page itself keeps clear of the notch, the home bar and the keyboard
                #if DEBUG
                if SelfCheck.traced { StateLabel() }
                #endif
            }
            .preferredColorScheme(.dark)
            .statusBarHidden(true)
            .persistentSystemOverlays(.hidden)                    // the home bar fades while there is only something to watch
            .onOpenURL { Tank.shared.visit($0) }                  // a friend's shark, or the code that a browser shows
        }
        // on the way out her books are closed, and the reminders worked out if there are to be any; in front again, the sound is seen to
        .onChange(of: phase) { _, now in if now == .active { Nudge.shared.back(); Tank.shared.up(); Cloud.shared.look() } else { Tank.shared.down(); if now == .background { Meet.shared.off() } } }
    }
}
