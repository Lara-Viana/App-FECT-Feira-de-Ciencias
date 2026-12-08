import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MapPin, Clock, CalendarDays, ArrowRight, type LucideIcon } from "lucide-react-native";
import Header from "@/components/Header";
import PageShell from "@/components/PageShell";
import { eventInfo, schedule } from "@/lib/mockData";
import { colors, fonts, ui } from "@/theme";

/** Tela inicial: dados do evento, atalhos e programação do dia (dados fixos de mockData.ts). */
export default function HomePage() {
  return (
    <>
      <Header eyebrow={`${eventInfo.edition} · ${eventInfo.institution}`} title={eventInfo.theme} />
      <PageShell>
        {/* Ficha do evento */}
        <View style={styles.section}>
          <View style={ui.card}>
            <InfoRow icon={CalendarDays} label="Data" value={eventInfo.date} />
            <InfoRow icon={Clock} label="Horário" value={eventInfo.hours} divider />
            <InfoRow icon={MapPin} label="Local" value={eventInfo.address} divider />
          </View>
        </View>

        {/* Atalhos */}
        <View style={[styles.section, styles.shortcuts]}>
          <Shortcut title="Projetos" description="Veja os estandes da feira" href="/projetos" />
          <Shortcut title="Premiação" description="Confira os vencedores" href="/premiacao" />
        </View>

        {/* Cronograma */}
        <View style={[styles.section, { marginTop: 32 }]}>
          <Text style={styles.h2}>Programação do dia</Text>
          <View style={styles.timeline}>
            {schedule.map((item, i) => (
              <View
                key={i}
                style={[styles.item, i === schedule.length - 1 && { paddingBottom: 0 }]}
              >
                <View style={styles.bullet} />
                <Text style={styles.time}>{item.time}</Text>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={[ui.muted, { marginTop: 2 }]}>{item.description}</Text>
                <View style={styles.place}>
                  <MapPin size={11} color={colors.inkSoft} />
                  <Text style={styles.placeText}>{item.place}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </PageShell>
    </>
  );
}

/** Cartão de atalho para outra aba. */
function Shortcut({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: "/projetos" | "/premiacao";
}) {
  return (
    <Pressable
      onPress={() => router.push(href)}
      style={({ pressed }) => [ui.card, styles.shortcut, pressed && { borderColor: colors.forest }]}
      accessibilityRole="link"
    >
      <Text style={styles.shortcutTitle}>{title}</Text>
      <Text style={styles.shortcutText}>{description}</Text>
      <ArrowRight size={16} color={colors.forest} style={{ marginTop: 12 }} />
    </Pressable>
  );
}

/** Linha da ficha do evento (ícone + rótulo + valor). */
function InfoRow({
  icon: Icon,
  label,
  value,
  divider,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  divider?: boolean;
}) {
  return (
    <View style={[styles.infoRow, divider && styles.divider]}>
      <View style={styles.infoIcon}>
        <Icon size={16} strokeWidth={2} color={colors.forest} />
      </View>
      <View>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 20 },
  shortcuts: { marginTop: 16, flexDirection: "row", gap: 12 },
  shortcut: { flex: 1, padding: 16 },
  shortcutTitle: { fontFamily: fonts.display600, fontSize: 15, color: colors.ink },
  shortcutText: { fontFamily: fonts.body400, fontSize: 12, color: colors.inkSoft, marginTop: 4 },
  h2: { fontFamily: fonts.display600, fontSize: 18, color: colors.ink },
  timeline: { marginTop: 16, marginLeft: 6, borderLeftWidth: 1, borderLeftColor: colors.line },
  item: { paddingLeft: 20, paddingBottom: 28, position: "relative" },
  bullet: {
    position: "absolute",
    left: -5.5,
    top: 4,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.amber,
  },
  time: { fontFamily: fonts.mono400, fontSize: 12, color: colors.forest },
  itemTitle: { fontFamily: fonts.display600, fontSize: 15, color: colors.ink, marginTop: 2 },
  place: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  placeText: { fontFamily: fonts.body400, fontSize: 12, color: colors.inkSoft },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper2,
  },
  infoLabel: { fontFamily: fonts.body400, fontSize: 11, color: colors.inkSoft },
  infoValue: { fontFamily: fonts.body500, fontSize: 14, color: colors.ink },
});
