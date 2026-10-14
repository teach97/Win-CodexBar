import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SettingsSnapshot } from "../types/bridge";
import FloatBarSettingsSection from "./SettingsSection";

vi.mock("../hooks/useLocale", () => import("../test/mocks/locale"));

const settings = {
  floatBarEnabled: true,
  floatBarOpacity: 90,
  floatBarScale: 100,
  floatBarFontSize: 14,
  floatBarColorGradient: true,
  floatBarOrientation: "horizontal",
  floatBarStyle: "floating",
  floatBarShowCost: false,
  floatBarShowWeekly: false,
  floatBarUseProviderOrder: false,
  claudeDailyRoutinesUsageVisible: true,
  claudeAllowReadingClaudeCodeCredentials: false,
  alibabaTokenPlanRegion: "cn",
  weeklyProgressWorkDays: null,
  floatBarShowResetInline: false,
  floatBarDarkText: false,
  floatBarClickThrough: false,
} as unknown as SettingsSnapshot;

describe("FloatBar settings", () => {
  it.each([true, false])("toggles the persisted gradient from %s", (enabled) => {
    const set = vi.fn();
    render(<FloatBarSettingsSection settings={{ ...settings, floatBarStyle: "taskbar", floatBarColorGradient: enabled }} saving={false} set={set} />);
    const toggle = screen.getByRole("checkbox", { name: "FloatBarColorGradient" });
    expect(toggle).toHaveProperty("checked", enabled);
    fireEvent.click(toggle);
    expect(set).toHaveBeenCalledWith({ floatBarColorGradient: !enabled });
  });

  it("commits a taskbar font size independently of the overall scale", () => {
    const set = vi.fn();
    render(<FloatBarSettingsSection settings={{ ...settings, floatBarStyle: "taskbar" }} saving={false} set={set} />);
    const slider = screen.getByRole("slider", { name: "FloatBarFontSize" });
    fireEvent.change(slider, { target: { value: "18" } });
    expect(set).not.toHaveBeenCalled();
    fireEvent.pointerUp(slider);
    expect(set).toHaveBeenCalledWith({ floatBarFontSize: 18 });
  });

  it("disables the taskbar font control for the floating style", () => {
    render(<FloatBarSettingsSection settings={settings} saving={false} set={vi.fn()} />);
    expect(screen.getByRole("slider", { name: "FloatBarFontSize" })).toBeDisabled();
  });

  it("uses the existing toggle to turn the taskbar bar off", () => {
    const set = vi.fn();
    render(<FloatBarSettingsSection settings={{ ...settings, floatBarStyle: "taskbar" }} saving={false} set={set} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "FloatBarShowFloatingBar" }));
    expect(set).toHaveBeenCalledWith({ floatBarEnabled: false });
  });

  it("disables the style selector while the bar is off", () => {
    render(<FloatBarSettingsSection settings={{ ...settings, floatBarEnabled: false }} saving={false} set={vi.fn()} />);
    expect(screen.getByRole("combobox", { name: "FloatBarStyle" })).toBeDisabled();
  });

  it("renders one cost toggle", () => {
    render(
      <FloatBarSettingsSection settings={settings} saving={false} set={vi.fn()} />,
    );

    expect(screen.getAllByText("FloatBarShowCost")).toHaveLength(1);
  });
});
