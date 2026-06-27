import type { SiteTemplateId, TemplateImageOverride, TemplateOverrides } from "@/types/resume";

export function createDefaultTemplateOverrides(templateId: SiteTemplateId): TemplateOverrides {
  return {
    templateId,
    imageOverrides: {},
    hiddenModuleIds: [],
  };
}

export function setTemplateImageOverride(
  overrides: TemplateOverrides,
  slotId: string,
  image: TemplateImageOverride,
): TemplateOverrides {
  return {
    ...overrides,
    imageOverrides: {
      ...overrides.imageOverrides,
      [slotId]: image,
    },
  };
}

export function removeTemplateImageOverride(overrides: TemplateOverrides, slotId: string): TemplateOverrides {
  const imageOverrides = { ...overrides.imageOverrides };
  delete imageOverrides[slotId];

  return {
    ...overrides,
    imageOverrides,
  };
}

export function hideTemplateModule(overrides: TemplateOverrides, moduleId: string): TemplateOverrides {
  if (overrides.hiddenModuleIds.includes(moduleId)) {
    return overrides;
  }

  return {
    ...overrides,
    hiddenModuleIds: [...overrides.hiddenModuleIds, moduleId],
  };
}

export function showTemplateModule(overrides: TemplateOverrides, moduleId: string): TemplateOverrides {
  return {
    ...overrides,
    hiddenModuleIds: overrides.hiddenModuleIds.filter((id) => id !== moduleId),
  };
}

export function isTemplateModuleHidden(overrides: TemplateOverrides | undefined, moduleId: string) {
  return Boolean(overrides?.hiddenModuleIds.includes(moduleId));
}
