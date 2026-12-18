# Unwetterzentrale

Amtliche Unwetterwarnungen für Ihre Region, gelesen aus dem öffentlichen Feed des Deutschen Wetterdienstes (DWD). Weder Konto noch API-Schlüssel sind nötig; der Dienst wird über das Internet (Cloud) erreicht und deckt Deutschland ab.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Unwetterzentrale** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

- **Region**: Teil des Namens eines Kreises, einer Stadt oder eines Landes, wie ihn der DWD schreibt (`Berlin`, `Kreis Konstanz`, `Bayern`). Eine Warnung wird berücksichtigt, wenn ihre Region oder ihr Land diesen Text enthält.
- **Mindeststufe**: 1 (gering) bis 4 (extrem). Warnungen darunter werden ignoriert.
- **Aktualisierungsintervall**: wie oft der Feed gelesen wird, 60 bis 3600 Sekunden.

Der Knopf **Warnungen jetzt prüfen** liest den Feed und meldet die Anzahl der gefundenen Warnungen.

## Verwendung

Das Gerät **Weather alerts** erscheint im Reiter Erkennung. Es hat zwei Merkmale: die höchste Warnstufe der Region (0 = keine Warnung, 4 = extrem) und den Titel der schwersten Warnung.

## Szenen und Dashboards

- **Auslöser „Neue Wetterwarnung“**: wird einmal pro Warnung ausgelöst, die nach dem Start der Integration ausgegeben wurde (beim Start bereits aktive Warnungen werden nicht wiederholt). Nach Schweregrad filtern; die Szene erhält `severity`, `level`, `event`, `region` und `headline`.
- **Aktion „Wetterwarnungen prüfen“**: liest den Feed sofort und liefert `count`, `max_level` und `headline` an die folgenden Aktionen.
- **Widget „Wetterwarnungen“**: höchste Stufe, Region, Anzahl der Warnungen, die schwersten Warnungen und ein Aktualisieren-Knopf.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-unwetterzentrale/issues).
