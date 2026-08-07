class ThemeAudit {
  constructor(expectedBackground = "#000000") {
    this.expectedBackground = expectedBackground;
  }

  compare(actual) {
    const changed = Object.entries(actual)
      .filter(([, value]) => value !== this.expectedBackground)
      .map(([key]) => key);
    return { valid: changed.length === 0, changed };
  }
}

const audit = new ThemeAudit();
console.log(audit.compare({ editor: "#000000", sidebar: "#000000" }));
