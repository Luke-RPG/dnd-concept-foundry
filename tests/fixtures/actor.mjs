export function demoData() {
  return { schemaVersion: 1, bbaMode: "base", hpMode: "manual", hpGrants: [],
    direct: { bbaSubtype: 0, bbaOther: 0, fortitude: 0, reflex: 0, will: 0, hpOther: 0, hpOtherSource: "", hpConApplications: 0, hpConSource: "" },
    identity: { race: "demo", subtype: "", className: "demo", level: 2, size: "medium", alignment: "", background: "", tags: "demo" },
    abilities: { str: { base: 16 }, dex: { base: 14 }, con: { base: 14 }, int: { base: 10 }, wis: { base: 12 }, cha: { base: 8 } },
    bases: { bba: 2, fortitude: 3, reflex: 1, will: 2, armor: 4, shield: 2, naturalArmor: 1, deflection: 1, luck: 1, hp: 12, hitDice: 2, hitDie: "d8", speed: null },
    hp: { current: -2 }, stamina: { current: 8 }, skills: [], resources: [], biography: "Demo",
    combat: { dead: false, critImmune: false, temp: [], rdAmount: 0, rdExcept: "", immune: "", vulnerable: "", resist: "", extraAttacks: 0, twoWeapon: "off" } };
}
