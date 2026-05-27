import { describe, expect, it, vi } from "vitest";
import { getTableConfig } from "drizzle-orm/pg-core";

describe("schema", () => {
  it("exports all tables", async () => {
    vi.resetModules();
    const schema = await import("./schema");
    expect(schema.users).toBeDefined();
    expect(schema.userIdentities).toBeDefined();
    expect(schema.airports).toBeDefined();
    expect(schema.airlines).toBeDefined();
    expect(schema.flights).toBeDefined();
    expect(schema.pendingImports).toBeDefined();
    expect(schema.mcpTokens).toBeDefined();
  });

  it("builds table configs with constraints and foreign keys", async () => {
    vi.resetModules();
    const schema = await import("./schema");
    const tables = [
      schema.users,
      schema.userIdentities,
      schema.airports,
      schema.airlines,
      schema.flights,
      schema.pendingImports,
      schema.mcpTokens,
    ];

    for (const table of tables) {
      const config = getTableConfig(table);
      expect(config.name).toBeTruthy();
      expect(config.columns.length).toBeGreaterThan(0);
    }

    const flightsConfig = getTableConfig(schema.flights);
    expect(flightsConfig.foreignKeys.length).toBeGreaterThan(0);
    expect(flightsConfig.uniqueConstraints.length).toBe(1);

    const identitiesConfig = getTableConfig(schema.userIdentities);
    expect(identitiesConfig.foreignKeys.length).toBe(1);
  });
});
