import { describe, expect, it } from 'vitest';
import { getCharacterDefinition } from '../../src/entities/CharacterCatalog';
import { findRopeLedge } from '../../src/environment/RopeLedge';
import hub from '../../src/levels/data/hub.json';
import { loadLevelData } from '../../src/levels/LevelLoader';

const level = loadLevelData(hub, 'hub.json');
const part = (id: string) =>
  level.staticGeometry.find((piece) => piece.id === id)!;

describe('Hub routes', () => {
  it('leaves an open shop below arrival with two short return jumps', () => {
    const arrival = part('arrival');
    const step = part('arrival-step');
    const shop = part('west-shop');
    expect(shop.y - arrival.y - arrival.height).toBeGreaterThanOrEqual(200);
    expect(step.x).toBeGreaterThan(arrival.x + arrival.width);
    expect(step.x - arrival.x - arrival.width).toBeLessThanOrEqual(100);
    expect(shop.y - step.y).toBeLessThanOrEqual(120);
    expect(step.y - arrival.y).toBeLessThanOrEqual(120);
  });

  it('seals the visible 3-0 alcove on the floor under a walkable roof', () => {
    const lock = part('lock');
    const roof = part('vault');
    expect(roof.x).toBe(part('west').x + part('west').width);
    expect(roof.x + roof.width).toBe(lock.x + lock.width);
    expect(roof.y + roof.height).toBe(lock.y);
    expect(lock.y + lock.height).toBe(part('floor').y);
    expect(level.exit.x + level.exit.width).toBeLessThan(lock.x);
    expect(level.exit.y).toBeGreaterThan(lock.y);
  });

  it('keeps 1-0 above both helpers and provides a clear ladder to the east shop', () => {
    const lip = part('pilot-ledge');
    const shop = part('east-shop');
    const pilot = getCharacterDefinition('pilot');
    const crew = level.characters.map((c) =>
      getCharacterDefinition(c.archetype),
    );
    for (const actor of crew) {
      let rise = 0;
      for (
        let velocity = actor.movementConfig.jumpSpeed - 1400 / 60;
        velocity > 0;
        velocity -= 1400 / 60
      )
        rise += velocity / 60;
      expect(rise > shop.y - lip.y).toBe(actor.archetype === 'pilot');
    }
    const ledge = findRopeLedge(
      {
        left: lip.x + 4,
        right: lip.x + 4 + pilot.width,
        top: lip.y - pilot.height,
        bottom: lip.y,
      },
      -1,
      level.staticGeometry,
      level.staticGeometry.map((p) => ({
        left: p.x,
        top: p.y,
        right: p.x + p.width,
        bottom: p.y + p.height,
      })),
      level.world,
      {
        width: Math.max(...crew.map((c) => c.width)),
        height: Math.max(...crew.map((c) => c.height)),
      },
    );
    expect(ledge).toMatchObject({
      top: lip.y,
      bottom: shop.y,
      hasLanding: true,
      direction: -1,
    });
    expect(ledge!.x).toBeGreaterThan(shop.x);
  });
});
