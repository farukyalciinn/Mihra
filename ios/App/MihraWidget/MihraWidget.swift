import WidgetKit
import SwiftUI

// MİHRA widget'ları: namaz vakti ve günün sözü.
// Vakitleri uygulama App Group'a yazar (MihraWidgetPlugin.setData):
// {"city":"…","hours":2,"days":{"2026-12-11":["06:03","07:30","12:30","15:00","17:21","18:42"],…}}
// Sıra: imsak, güneş, öğle, ikindi, akşam, yatsı. Geri sayımı iOS kendisi yürütür (Text(.timer)).

let GROUP = "group.com.farukyalcin.mihra"
let NAMES = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı"]
let PIDX = [0, 2, 3, 4, 5]
let GOLD = Color(red: 0.906, green: 0.788, blue: 0.545)
let CREAM = Color(red: 0.957, green: 0.937, blue: 0.882)
let MINT = Color(red: 0.624, green: 0.788, blue: 0.722)
let BG = LinearGradient(colors: [Color(red: 0.043, green: 0.122, blue: 0.102), Color(red: 0.078, green: 0.275, blue: 0.227)],
                        startPoint: .top, endPoint: .bottom)

func hm(_ d: Date) -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier: "tr_TR")
    f.dateFormat = "HH:mm"
    return f.string(from: d)
}

// MARK: - Veri

struct Store {
    var city = ""
    var hours = 2
    var days: [String: [String]] = [:]

    static func load() -> Store {
        var s = Store()
        guard let str = UserDefaults(suiteName: GROUP)?.string(forKey: "data"),
              let data = str.data(using: .utf8),
              let o = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return s }
        s.city = o["city"] as? String ?? ""
        s.hours = max(1, o["hours"] as? Int ?? 2)
        s.days = o["days"] as? [String: [String]] ?? [:]
        return s
    }

    /// Günün 6 vakti; veri yoksa nil
    func times(_ d: Date) -> [Date]? {
        let cal = Calendar.current
        let c = cal.dateComponents([.year, .month, .day], from: d)
        let k = String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
        guard let a = days[k], a.count >= 6 else { return nil }
        var r: [Date] = []
        for s in a.prefix(6) {
            let p = s.split(separator: ":")
            guard p.count >= 2, let h = Int(p[0].trimmingCharacters(in: .whitespaces)), let m = Int(p[1].prefix(2)),
                  let x = cal.date(bySettingHour: h, minute: m, second: 0, of: d) else { return nil }
            r.append(x)
        }
        return r
    }
}

// MARK: - Namaz vakti widget'ı

struct VakitEntry: TimelineEntry {
    let date: Date
    let ok: Bool
    let city: String
    let next: String
    let nextAt: Date
    let nextIdx: Int
    let cur: String
    let today: [Date]
    let soz: (String, String)
}

func makeEntry(_ s: Store, at now: Date) -> VakitEntry {
    let cal = Calendar.current
    let sz = sozAt(now, hours: s.hours)
    guard let t = s.times(now) else {
        return VakitEntry(date: now, ok: false, city: s.city, next: "", nextAt: now, nextIdx: -1, cur: "", today: [], soz: sz)
    }
    let tom = cal.date(byAdding: .day, value: 1, to: now) ?? now
    let t2 = s.times(tom)
    let imsak2 = t2?[0] ?? cal.date(byAdding: .day, value: 1, to: t[0]) ?? t[0]
    var idx = -1
    var at = now
    for i in 0..<5 where t[PIDX[i]] > now {
        idx = i
        at = t[PIDX[i]]
        break
    }
    if idx < 0 { idx = 0; at = imsak2 }
    let cur: String
    if now >= t[0] && now < t[1] { cur = "Sabah vakti · çıkar \(hm(t[1]))" }
    else if now >= t[1] && now < t[2] { cur = "Sabah vakti çıktı · Öğle \(hm(t[2]))" }
    else if now >= t[2] && now < t[3] { cur = "Öğle vakti · çıkar \(hm(t[3]))" }
    else if now >= t[3] && now < t[4] { cur = "İkindi vakti · çıkar \(hm(t[4]))" }
    else if now >= t[4] && now < t[5] { cur = "Akşam vakti · çıkar \(hm(t[5]))" }
    else if now >= t[5] { cur = "Yatsı vakti · çıkar \(hm(imsak2))" }
    else { cur = "Yatsı vakti · çıkar \(hm(t[0]))" }
    return VakitEntry(date: now, ok: true, city: s.city, next: NAMES[idx], nextAt: at, nextIdx: idx, cur: cur, today: t, soz: sz)
}

let SAMPLE: VakitEntry = {
    let n = Date()
    let t = (0..<6).map { n.addingTimeInterval(Double($0) * 7200 - 3600) }
    return VakitEntry(date: n, ok: true, city: "İstanbul", next: "İkindi", nextAt: n.addingTimeInterval(4500), nextIdx: 2,
                      cur: "Öğle vakti · çıkar \(hm(n.addingTimeInterval(4500)))", today: t, soz: SOZ[0])
}()

struct VakitProvider: TimelineProvider {
    func placeholder(in context: Context) -> VakitEntry { SAMPLE }

    func getSnapshot(in context: Context, completion: @escaping (VakitEntry) -> Void) {
        let s = Store.load()
        completion(s.days.isEmpty ? SAMPLE : makeEntry(s, at: Date()))
    }

    // Vakit girişlerinde, güneş doğuşunda ve gece yarısında yeni kayıt; geri sayım arada kendiliğinden akar
    func getTimeline(in context: Context, completion: @escaping (Timeline<VakitEntry>) -> Void) {
        let s = Store.load()
        let cal = Calendar.current
        let now = Date()
        guard s.times(now) != nil else {
            completion(Timeline(entries: [makeEntry(s, at: now)], policy: .after(now.addingTimeInterval(1800))))
            return
        }
        var points: [Date] = [now]
        for off in 0...1 {
            if let d = cal.date(byAdding: .day, value: off, to: now), let t = s.times(d) {
                points += t.filter { $0 > now }.map { $0.addingTimeInterval(1) }
            }
        }
        // söz de değişsin diye saat dilimi sınırları
        let step = Double(s.hours * 3600)
        let off = Double(TimeZone.current.secondsFromGMT(for: now))
        var b = (floor((now.timeIntervalSince1970 + off) / step) + 1) * step - off
        while b < now.timeIntervalSince1970 + 86400 { points.append(Date(timeIntervalSince1970: b + 1)); b += step }
        if let mid = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: now)) { points.append(mid.addingTimeInterval(1)) }
        let list = Array(Set(points)).sorted().prefix(40)
        completion(Timeline(entries: list.map { makeEntry(s, at: $0) }, policy: .atEnd))
    }
}

struct VakitView: View {
    let e: VakitEntry
    @Environment(\.widgetFamily) var family

    var body: some View {
        content.widgetBackground(lock: family.isLock)
    }

    @ViewBuilder var content: some View {
        if !e.ok {
            VStack(alignment: .leading, spacing: 4) {
                Text("MİHRA").font(.headline).foregroundColor(GOLD)
                Text("Vakitler için MİHRA’yı bir kez aç.").font(.caption).foregroundColor(CREAM)
            }
        } else {
            switch family {
            case .accessoryInline:
                Text("\(e.next) \(hm(e.nextAt))")
            case .accessoryCircular:
                VStack(spacing: 0) {
                    Text(e.next).font(.system(size: 11, weight: .bold)).minimumScaleFactor(0.6)
                    Text(hm(e.nextAt)).font(.system(size: 14, weight: .semibold))
                }
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    HStack(spacing: 4) {
                        Text("\(e.next) · \(hm(e.nextAt))").font(.system(size: 14, weight: .bold))
                        Text(e.nextAt, style: .timer).font(.system(size: 14)).monospacedDigit()
                    }
                    Text(e.cur).font(.system(size: 11)).lineLimit(1).minimumScaleFactor(0.7)
                }
            case .systemSmall:
                VStack(alignment: .leading, spacing: 2) {
                    Text(e.city).font(.system(size: 10)).foregroundColor(MINT).lineLimit(1)
                    Text("\(e.next) · \(hm(e.nextAt))").font(.system(size: 15, weight: .bold)).foregroundColor(GOLD).lineLimit(1)
                    Text(e.nextAt, style: .timer).font(.system(size: 28, weight: .medium)).monospacedDigit()
                        .foregroundColor(CREAM).minimumScaleFactor(0.6).lineLimit(1)
                    Spacer(minLength: 0)
                    Text(e.cur).font(.system(size: 10)).foregroundColor(MINT).lineLimit(2)
                }.frame(maxWidth: .infinity, alignment: .leading)
            default:
                VStack(alignment: .leading, spacing: 4) {
                    Text("MİHRA · \(e.city)").font(.system(size: 10)).foregroundColor(MINT).lineLimit(1)
                    HStack(alignment: .firstTextBaseline) {
                        Text("\(e.next) · \(hm(e.nextAt))").font(.system(size: 18, weight: .bold)).foregroundColor(GOLD).lineLimit(1)
                        Spacer()
                        Text(e.nextAt, style: .timer).font(.system(size: 28, weight: .medium)).monospacedDigit()
                            .foregroundColor(CREAM).multilineTextAlignment(.trailing).lineLimit(1).minimumScaleFactor(0.6)
                    }
                    Text(e.cur).font(.system(size: 12)).foregroundColor(CREAM).lineLimit(1)
                    Spacer(minLength: 4)
                    HStack {
                        ForEach(0..<5, id: \.self) { i in
                            VStack(spacing: 1) {
                                Text(NAMES[i]).font(.system(size: 11)).foregroundColor(i == e.nextIdx ? GOLD : MINT)
                                Text(e.today.count == 6 ? hm(e.today[PIDX[i]]) : "--:--").font(.system(size: 14, weight: .bold))
                                    .foregroundColor(i == e.nextIdx ? GOLD : CREAM)
                            }
                            if i < 4 { Spacer(minLength: 0) }
                        }
                    }
                    if family == .systemLarge {
                        Spacer(minLength: 8)
                        Text("“\(e.soz.0)”").font(.system(size: 15).italic()).foregroundColor(CREAM).lineLimit(6).minimumScaleFactor(0.7)
                        Text(e.soz.1).font(.system(size: 11)).foregroundColor(GOLD)
                    }
                }
            }
        }
    }
}

struct VakitWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "MihraVakit", provider: VakitProvider()) { e in VakitView(e: e) }
            .configurationDisplayName("Namaz Vakti")
            .description("Sıradaki namaz, canlı geri sayım, vaktin çıkış saati ve günün beş vakti.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular, .accessoryInline, .accessoryCircular])
    }
}

// MARK: - Günün sözü widget'ı (uygulamadaki gibi birkaç saatte bir değişir)

func sozAt(_ d: Date, hours: Int) -> (String, String) {
    let off = Double(TimeZone.current.secondsFromGMT(for: d))
    let slot = Int(floor((d.timeIntervalSince1970 + off) / Double(max(1, hours) * 3600)))
    return SOZ[((slot % SOZ.count) + SOZ.count) % SOZ.count]
}

struct SozEntry: TimelineEntry {
    let date: Date
    let soz: (String, String)
}

struct SozProvider: TimelineProvider {
    func placeholder(in context: Context) -> SozEntry { SozEntry(date: Date(), soz: SOZ[0]) }

    func getSnapshot(in context: Context, completion: @escaping (SozEntry) -> Void) {
        completion(SozEntry(date: Date(), soz: sozAt(Date(), hours: Store.load().hours)))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SozEntry>) -> Void) {
        let h = Store.load().hours
        let now = Date()
        let step = Double(h * 3600)
        let off = Double(TimeZone.current.secondsFromGMT(for: now))
        var list = [SozEntry(date: now, soz: sozAt(now, hours: h))]
        var b = (floor((now.timeIntervalSince1970 + off) / step) + 1) * step - off
        while b < now.timeIntervalSince1970 + 86400 {
            let d = Date(timeIntervalSince1970: b + 1)
            list.append(SozEntry(date: d, soz: sozAt(d, hours: h)))
            b += step
        }
        completion(Timeline(entries: list, policy: .atEnd))
    }
}

struct SozView: View {
    let e: SozEntry
    @Environment(\.widgetFamily) var family

    var body: some View {
        content.widgetBackground(lock: family.isLock)
    }

    @ViewBuilder var content: some View {
        switch family {
        case .accessoryInline:
            Text(e.soz.0)
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text("“\(e.soz.0)”").font(.system(size: 13).italic()).lineLimit(3).minimumScaleFactor(0.5)
                Text(e.soz.1).font(.system(size: 10))
            }
        default:
            VStack(alignment: .leading, spacing: 6) {
                Spacer(minLength: 0)
                Text("“\(e.soz.0)”")
                    .font(.system(size: family == .systemSmall ? 14 : family == .systemLarge ? 22 : 17).italic())
                    .foregroundColor(CREAM).minimumScaleFactor(0.6)
                Text(e.soz.1).font(.system(size: 11)).foregroundColor(GOLD)
                Spacer(minLength: 0)
            }.frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

struct SozWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "MihraSoz", provider: SozProvider()) { e in SozView(e: e) }
            .configurationDisplayName("Günün Sözü")
            .description("Kur’an’dan ve hadislerden bir söz; birkaç saatte bir değişir.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: - Ortak

extension WidgetFamily {
    var isLock: Bool { self == .accessoryInline || self == .accessoryCircular || self == .accessoryRectangular }
}

extension View {
    /// iOS 17+: containerBackground zorunlu; öncesinde arka plan ve kenar boşluğu elle verilir
    @ViewBuilder func widgetBackground(lock: Bool) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.containerBackground(for: .widget) {
                if lock { Color.clear } else { BG }
            }
        } else if lock {
            self
        } else {
            self.padding().frame(maxWidth: .infinity, maxHeight: .infinity).background(BG)
        }
    }
}

@main
struct MihraWidgets: WidgetBundle {
    var body: some Widget {
        VakitWidget()
        SozWidget()
    }
}
