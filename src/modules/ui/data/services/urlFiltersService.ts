export interface UrlFiltersSettings {
  [key: string]: unknown;
}

const urlFiltersDefault: UrlFiltersSettings = {};

export default class UrlFiltersService {
  private readonly settings: UrlFiltersSettings;

  constructor(settings: UrlFiltersSettings = urlFiltersDefault) {
    this.settings = { ...urlFiltersDefault, ...settings };
  }

  getSettings(): UrlFiltersSettings {
    return { ...this.settings };
  }
}
