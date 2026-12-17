import type { CSSProperties } from "react";
import { ProviderIcon } from "../components/providers/ProviderIcon";
import { useFormattedResetTime } from "../hooks/useFormattedResetTime";
import { useLocale } from "../hooks/useLocale";
import { describeProviderState } from "../lib/providerState";
import { resetDescriptionFallback } from "../lib/usageWindows";
import type { ProviderUsageSnapshot, RateWindowSnapshot } from "../types/bridge";

interface Props {
  provider: ProviderUsageSnapshot;
  scale: number;
  fontSize: number;
  colorGradient: boolean;
  /** Reset tooltip as a countdown (true) or as a local clock time (false). */
  resetRelative?: boolean;
  canDrag?: boolean;
  style: CSSProperties;
}

/** Reset tooltip text for one window, or null when it has none to show. */
function useTooltipReset(window: RateWindowSnapshot | null | undefined, relative: boolean): string | null {
  const { t } = useLocale();
  const informational = window?.isInformational === true;
  const text = useFormattedResetTime(
    window?.resetsAt ?? null,
    window && !informational ? resetDescriptionFallback(window) : null,
    relative,
  );
  if (!text || !window || informational) return null;
  // A clock time has no wording of its own, so it gets the "Resets …" label.
  return relative || !window.resetsAt ? text : t("ResetsAtLabel").replace("{}", text);
}

export default function TaskbarQuotaPill({
  provider,
  scale,
  fontSize,
  colorGradient,
  resetRelative = true,
  canDrag = true,
  style,
}: Props) {
  const { t } = useLocale();
  const state = describeProviderState(provider.errorState);
  const remainingLabel = t("FloatBarRemainingSuffix");
  const windows = [provider.primary, provider.secondary];
  const periods = [
    { minutes: 300, label: t("PanelFiveHours") },
    { minutes: 7 * 24 * 60, label: t("ProviderWeekly") },
  ] as const;
  const sessionReset = useTooltipReset(windows.find(window => window?.windowMinutes === periods[0].minutes), resetRelative);
  const weeklyReset = useTooltipReset(windows.find(window => window?.windowMinutes === periods[1].minutes), resetRelative);
  const resets = [sessionReset, weeklyReset];
  const rows = periods.map(({ minutes, label }, index) => {
    const window = windows.find(window => window?.windowMinutes === minutes);
    const remaining = window && !window.isInformational && Number.isFinite(window.remainingPercent)
      ? Math.max(0, Math.min(100, window.remainingPercent))
      : null;
    const value = remaining === null ? "—" : `${Math.round(remaining)}%`;
    const color = colorGradient && remaining !== null ? `hsl(${remaining * 1.2}, 85%, 60%)` : undefined;
    return { label, value, color, reset: resets[index] };
  });

  return (
    <div
      className={`floatbar__pill floatbar__pill--stacked${state.isProblem ? " floatbar__pill--crit" : ""}`}
      title={state.isProblem
        ? `${provider.displayName}: ${t(state.labelKey)}`
        : `${provider.displayName}\n${rows.map(row => `${row.label}: ${row.value} ${remainingLabel}${row.reset ? ` · ${row.reset}` : ""}`).join("\n")}`}
      data-tauri-drag-region={canDrag || undefined}
      style={style}
    >
      <span className="floatbar__provider-icon" data-tauri-drag-region={canDrag || undefined}>
        <ProviderIcon providerId={provider.providerId} size={Math.round(fontSize * 2 * scale)} />
      </span>
      {state.isProblem ? (
        <span className="floatbar__pct" aria-label={t(state.labelKey)} data-tauri-drag-region={canDrag || undefined}>!</span>
      ) : (
        <span className="floatbar__quota-values" data-tauri-drag-region={canDrag || undefined}>
          {rows.map(row => (
            <span
              key={row.label}
              className="floatbar__quota-row"
              style={{ color: row.color }}
              aria-label={`${row.label} ${remainingLabel}`}
              data-tauri-drag-region={canDrag || undefined}
            >
              {row.value}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}
