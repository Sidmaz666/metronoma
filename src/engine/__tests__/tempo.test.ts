import { getTempoMarking } from "../tempo";

describe("getTempoMarking", () => {
  it("maps BPM ranges to Italian markings", () => {
    expect(getTempoMarking(40)).toBe("Largo");
    expect(getTempoMarking(59)).toBe("Largo");
    expect(getTempoMarking(60)).toBe("Adagio");
    expect(getTempoMarking(71)).toBe("Adagio");
    expect(getTempoMarking(72)).toBe("Andante");
    expect(getTempoMarking(95)).toBe("Andante");
    expect(getTempoMarking(96)).toBe("Moderato");
    expect(getTempoMarking(119)).toBe("Moderato");
    expect(getTempoMarking(120)).toBe("Allegro");
    expect(getTempoMarking(167)).toBe("Allegro");
    expect(getTempoMarking(168)).toBe("Presto");
    expect(getTempoMarking(199)).toBe("Presto");
    expect(getTempoMarking(200)).toBe("Prestissimo");
    expect(getTempoMarking(240)).toBe("Prestissimo");
  });
});
