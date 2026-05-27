import { describe, expect, it } from "vitest";
import { mapFlightRow, mapPendingImportRow } from "./mappers";

describe("db mappers", () => {
  it("maps flight rows", () => {
    const row = {
      id: "flight-1",
      userId: "user-1",
      date: "2024-06-01",
      departIata: "SFO",
      arriveIata: "LHR",
      airlineIata: "UA",
      flightNumber: "UA930",
      cabin: "Business",
      miles: 5359,
      minutes: 660,
      sourceMessageId: null,
      importedAt: new Date("2024-06-01T12:00:00Z"),
    };

    expect(mapFlightRow(row)).toEqual({
      id: "flight-1",
      date: "2024-06-01",
      from: "SFO",
      to: "LHR",
      airline: "UA",
      flight: "UA930",
      miles: 5359,
      minutes: 660,
      class: "Business",
    });
  });

  it("maps pending import rows with detected data and confidence", () => {
    const row = {
      id: "p1",
      userId: "user-1",
      messageId: "msg-1",
      subject: "Receipt",
      fromAddr: "noreply@airline.com",
      snippet: "Receipt",
      detected: { date: "2025-05-12", from: "SFO", to: "LHR", airline: "UA", flight: "UA930" },
      confidence: "0.980",
      createdAt: new Date("2025-05-12T12:00:00Z"),
      status: "pending",
    };

    expect(mapPendingImportRow(row)).toEqual({
      id: "p1",
      subject: "Receipt",
      from: "noreply@airline.com",
      detected: row.detected,
      confidence: 0.98,
    });
  });

  it("maps pending import rows without detected data or confidence", () => {
    const row = {
      id: "p2",
      userId: "user-1",
      messageId: "msg-2",
      subject: "Lunch?",
      fromAddr: "friend@example.com",
      snippet: null,
      detected: null,
      confidence: null,
      createdAt: new Date("2025-05-12T12:00:00Z"),
      status: "pending",
    };

    expect(mapPendingImportRow(row)).toEqual({
      id: "p2",
      subject: "Lunch?",
      from: "friend@example.com",
      detected: null,
      confidence: 0,
    });
  });
});
