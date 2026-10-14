import { useEffect, useState } from "react";
import { Field, Select, SettingSelect, SettingToggle, type SettingsControl } from "../components/FormControls";
import { useDraftNumber } from "../hooks/useDraftNumber";
import { useLocale } from "../hooks/useLocale";
import type { FloatBarOrientation } from "../types/bridge";
import { getFloatBarTaskbars, type FloatBarTaskbar } from "./api";

/**
 * Settings UI block for the floating capacity bar. Rendered as one row
 * in the Display tab — kept in this module so the Display tab only
 * imports a single component.
 */
export default function FloatBarSettingsSection({ settings, saving, set }: SettingsControl) {
  const { t } = useLocale();
  const ctl = { settings, set, saving };
  const opacity = useDraftNumber(settings.floatBarOpacity);
  const scale = useDraftNumber(settings.floatBarScale);
  const fontSize = useDraftNumber(settings.floatBarFontSize ?? 14);
  const taskbarPosition = useDraftNumber(settings.floatBarTaskbarPosition ?? 10);
  const docked = settings.floatBarStyle === "taskbar" && settings.floatBarTaskbarDocked;
  const [taskbars, setTaskbars] = useState<FloatBarTaskbar[]>([]);
  useEffect(() => {
    if (!settings.floatBarEnabled || settings.floatBarStyle !== "taskbar") return;
    let cancelled = false;
    void getFloatBarTaskbars().then((available) => {
      if (!cancelled) setTaskbars(available);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [settings.floatBarEnabled, settings.floatBarStyle, settings.floatBarTaskbarDocked]);
  const monitor = settings.floatBarTaskbarMonitor ?? "";
  const monitorOptions = [
    { value: "", label: t("FloatBarTaskbarPrimaryMonitor") },
    ...taskbars.map((taskbar) => ({
      value: taskbar.id,
      label: `${taskbar.name} (${taskbar.width} × ${taskbar.height})`,
    })),
    ...(monitor && !taskbars.some((taskbar) => taskbar.id === monitor)
      ? [{ value: monitor, label: `${t("FloatBarTaskbarMonitorUnavailable")} (${monitor})` }]
      : []),
  ];
  const commitOpacity = () => {
    opacity.commit(opacity.draft, (value) => set({ floatBarOpacity: value }));
  };
  const commitScale = () => {
    scale.commit(scale.draft, (value) => set({ floatBarScale: value }));
  };
  const commitFontSize = () => {
    fontSize.commit(fontSize.draft, (value) => set({ floatBarFontSize: value }));
  };
  const commitTaskbarPosition = () => {
    taskbarPosition.commit(taskbarPosition.draft, (value) => set({ floatBarTaskbarPosition: value }));
  };

  return (
    <section className="settings-section">
      <h3 className="settings-section__title">{t("FloatBarSectionTitle")}</h3>
      <div className="settings-section__group">
        <SettingToggle
          ctl={ctl}
          field="floatBarEnabled"
          label={t("FloatBarShowFloatingBar")}
          description={t("FloatBarShowFloatingBarHelper")}
        />
        <Field
          label={t("FloatBarOrientation")}
          description={t("FloatBarOrientationHelper")}
        >
          <Select
            value={docked ? "horizontal" : settings.floatBarOrientation}
            disabled={saving || !settings.floatBarEnabled || docked}
            options={[
              { value: "horizontal", label: t("FloatBarOrientationHorizontal") },
              { value: "vertical", label: t("FloatBarOrientationVertical") },
            ]}
            onChange={(v) => set({ floatBarOrientation: v as FloatBarOrientation })}
          />
        </Field>
        <SettingSelect
          ctl={ctl}
          field="floatBarStyle"
          label={t("FloatBarStyle")}
          description={t("FloatBarStyleHelper")}
          disabled={saving || !settings.floatBarEnabled}
          options={[
            { value: "floating", label: t("FloatBarStyleFloating") },
            { value: "taskbar", label: t("FloatBarStyleTaskbar") },
          ]}
        />
        {settings.floatBarStyle === "taskbar" && (
          <>
            <SettingToggle
              ctl={ctl}
              field="floatBarTaskbarDocked"
              label={t("FloatBarTaskbarDocked")}
              description={t("FloatBarTaskbarDockedHelper")}
              disabled={saving || !settings.floatBarEnabled}
            />
            <SettingSelect
              ctl={ctl}
              field="floatBarTaskbarMonitor"
              label={t("FloatBarTaskbarMonitor")}
              description={t("FloatBarTaskbarMonitorHelper")}
              disabled={saving || !settings.floatBarEnabled || !docked}
              options={monitorOptions}
            />
            <Field
              label={`${t("FloatBarTaskbarPosition")} (${taskbarPosition.draft}%)`}
              description={t("FloatBarTaskbarPositionHelper")}
            >
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={taskbarPosition.draft}
                disabled={saving || !settings.floatBarEnabled || !docked}
                onChange={(e) => taskbarPosition.setDraft(Number(e.target.value))}
                onPointerUp={commitTaskbarPosition}
                onTouchEnd={commitTaskbarPosition}
                onBlur={commitTaskbarPosition}
                onKeyUp={commitTaskbarPosition}
                aria-label={t("FloatBarTaskbarPosition")}
              />
            </Field>
          </>
        )}
        <Field
          label={`${t("FloatBarOpacity")} (${opacity.draft}%)`}
          description={t("FloatBarOpacityHelper")}
        >
          <input
            type="range"
            min={30}
            max={100}
            step={5}
            value={opacity.draft}
            disabled={!settings.floatBarEnabled}
            onChange={(e) => opacity.setDraft(Number(e.target.value))}
            onPointerUp={commitOpacity}
            onTouchEnd={commitOpacity}
            onBlur={commitOpacity}
            onKeyUp={commitOpacity}
            aria-label={t("FloatBarOpacityAriaLabel")}
          />
        </Field>
        <Field
          label={`${t("FloatBarFontSize")} (${fontSize.draft}px)`}
          description={t("FloatBarFontSizeHelper")}
        >
          <input
            type="range"
            min={10}
            max={20}
            step={1}
            value={fontSize.draft}
            disabled={saving || !settings.floatBarEnabled || settings.floatBarStyle !== "taskbar"}
            onChange={(e) => fontSize.setDraft(Number(e.target.value))}
            onPointerUp={commitFontSize}
            onTouchEnd={commitFontSize}
            onBlur={commitFontSize}
            onKeyUp={commitFontSize}
            aria-label={t("FloatBarFontSize")}
          />
        </Field>
        <Field
          label={`${t("FloatBarSize")} (${scale.draft}%)`}
          description={t("FloatBarSizeHelper")}
        >
          <input
            type="range"
            min={75}
            max={200}
            step={5}
            value={scale.draft}
            disabled={!settings.floatBarEnabled}
            onChange={(e) => scale.setDraft(Number(e.target.value))}
            onPointerUp={commitScale}
            onTouchEnd={commitScale}
            onBlur={commitScale}
            onKeyUp={commitScale}
            aria-label={t("FloatBarSizeAriaLabel")}
          />
        </Field>
        <SettingToggle
          ctl={ctl}
          field="floatBarColorGradient"
          label={t("FloatBarColorGradient")}
          description={t("FloatBarColorGradientHelper")}
          disabled={saving || !settings.floatBarEnabled || settings.floatBarStyle !== "taskbar"}
        />
        <SettingToggle
          ctl={ctl}
          field="floatBarShowCost"
          label={t("FloatBarShowCost")}
          description={t("FloatBarShowCostDescription")}
          disabled={saving || !settings.floatBarEnabled}
        />
        <SettingToggle
          ctl={ctl}
          field="floatBarShowResetInline"
          label={t("FloatBarShowResetInline")}
          description={t("FloatBarShowResetInlineHelper")}
          disabled={saving || !settings.floatBarEnabled}
        />
        <SettingToggle
          ctl={ctl}
          field="floatBarShowWeekly"
          label={t("FloatBarShowWeekly")}
          description={t("FloatBarShowWeeklyHelper")}
          disabled={saving || !settings.floatBarEnabled}
        />
        <SettingToggle
          ctl={ctl}
          field="floatBarUseProviderOrder"
          label={t("FloatBarUseProviderOrder")}
          description={t("FloatBarUseProviderOrderHelper")}
          disabled={saving || !settings.floatBarEnabled}
        />
        <SettingToggle
          ctl={ctl}
          field="floatBarDarkText"
          label={t("FloatBarInvertColors")}
          description={t("FloatBarInvertColorsHelper")}
          disabled={saving || !settings.floatBarEnabled}
        />
        <SettingToggle
          ctl={ctl}
          field="floatBarClickThrough"
          label={t("FloatBarClickThrough")}
          description={t("FloatBarClickThroughHelper")}
          disabled={saving || !settings.floatBarEnabled}
        />
      </div>
    </section>
  );
}
