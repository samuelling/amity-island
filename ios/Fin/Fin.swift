// The fin on the home screen: nothing but water, and sometimes a fin in it. It is somewhere else every time you look, and nearer when she is hungry.
// No fin: she is out at sea. There is nothing to read on it and nothing to press; a tap opens the tank.
import SwiftUI
import WidgetKit

@main
struct FinBundle: WidgetBundle {
    var body: some Widget { FinWidget() }
}

struct FinWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "fin", provider: Ahead()) { FinView(look: $0.look) }
            .configurationDisplayName("The fin")
            .description("Your shark, as far as you can see it. The hungrier, the nearer.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular])
            .contentMarginsDisabled()
    }
}

struct Glance: TimelineEntry {
    let date: Date
    let look: Look
}

/// The looks of the next hours, one for each quarter of an hour. After that iOS asks again, and the app asks for it whenever you have been there.
struct Ahead: TimelineProvider {
    func placeholder(in context: Context) -> Glance { Glance(date: .now, look: Look(light: "d", near: 1, take: 1, flip: false, side: 0.62)) }

    func getSnapshot(in context: Context, completion: @escaping (Glance) -> Void) {
        completion(context.isPreview ? Glance(date: .now, look: Look(light: "d", near: 2, take: 0, flip: false, side: 0.62)) : Glance(date: .now, look: Look(at: .now, note: Note.read())))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Glance>) -> Void) {
        let note = Note.read(), now = Date.now, quarter = 900.0, first = (now.timeIntervalSince1970 / quarter).rounded(.down) * quarter
        let L = [Glance(date: now, look: Look(at: now, note: note))] + (1 ... 27).map { i in let t = Date(timeIntervalSince1970: first + Double(i) * quarter); return Glance(date: t, look: Look(at: t, note: note)) }
        completion(Timeline(entries: L, policy: .atEnd))
    }
}

struct FinView: View {
    let look: Look
    @Environment(\.widgetFamily) private var family
    @Environment(\.displayScale) private var scale

    var body: some View {
        Group {
            switch family {
            case .accessoryCircular: ZStack { AccessoryWidgetBackground(); FinLine(look: look, round: true) }.clipShape(Circle())
            case .accessoryRectangular: FinLine(look: look)
            default: GeometryReader { g in if let i = Water.picture(look, g.size, scale) { whole(Image(uiImage: i)).frame(width: g.size.width, height: g.size.height) } }
            }
        }
        .containerBackground(for: .widget) { Color(red: 0.05, green: 0.16, blue: 0.27) }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(look.said)
    }

    /// Tinted or clear icons are your business; the sea keeps its own colors.
    @ViewBuilder private func whole(_ i: Image) -> some View {
        if #available(iOS 18.0, *) { i.resizable().widgetAccentedRenderingMode(.fullColor) } else { i.resizable() }
    }
}
