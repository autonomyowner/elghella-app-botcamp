/// <reference types="vite/client" />
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

const modules = import.meta.glob('./**/*.ts');

const FR_AR = { fr: 'Blida', ar: 'البليدة' };

test('machines.create requires auth', async () => {
  const t = convexTest(schema, modules);
  await expect(
    t.mutation(api.machines.create, {
      title: 'Tracteur 90 CV', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 9000, wilaya: FR_AR,
    }),
  ).rejects.toThrow();
});

test('a user can list a machine for rent and it appears in list', async () => {
  const t = convexTest(schema, modules);
  const uid = await t.run((ctx) => ctx.db.insert('users', { name: 'Karim', verified: true }));
  const asUid = t.withIdentity({ subject: uid });

  await asUid.mutation(api.machines.create, {
    title: 'Tracteur 90 CV', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 9000, wilaya: FR_AR, phone: '0555',
  });
  const rows = await asUid.query(api.machines.list, { kind: 'all' });
  const mine = rows.find((m) => m.fr === 'Tracteur 90 CV');
  expect(mine).toBeTruthy();
  expect(mine?.ownerId).toBe(uid);
  expect(mine?.owner).toBe('Karim');
  expect(mine?.avail).toBe(true);
});

test('a user can list a cold-room and price must be positive', async () => {
  const t = convexTest(schema, modules);
  const uid = await t.run((ctx) => ctx.db.insert('users', { name: 'Sara', verified: true }));
  const asUid = t.withIdentity({ subject: uid });

  await expect(
    asUid.mutation(api.coldrooms.create, { title: 'X', m3: 80, temp: '0-4', price: 0, wilaya: FR_AR }),
  ).rejects.toThrow();

  await asUid.mutation(api.coldrooms.create, { title: 'Chambre 80 m³', m3: 80, temp: '0 – 4 °C', price: 1800, wilaya: FR_AR });
  const rows = await asUid.query(api.coldrooms.list, {});
  expect(rows.find((c) => c.fr === 'Chambre 80 m³')?.m3).toBe(80);
});

test('chat: open conversation, send messages, inbox reflects last message', async () => {
  const t = convexTest(schema, modules);
  const a = await t.run((ctx) => ctx.db.insert('users', { name: 'Ali', verified: true }));
  const b = await t.run((ctx) => ctx.db.insert('users', { name: 'Bilal', verified: true }));
  const asA = t.withIdentity({ subject: a });
  const asB = t.withIdentity({ subject: b });

  const cid = await asA.mutation(api.chat.openConversation, { otherId: b });
  // Opening again returns the SAME conversation (one per pair).
  const cid2 = await asB.mutation(api.chat.openConversation, { otherId: a });
  expect(cid2).toBe(cid);

  await asA.mutation(api.chat.sendMessage, { conversationId: cid, text: 'Salam, dispo?' });
  await asB.mutation(api.chat.sendMessage, { conversationId: cid, text: 'Oui demain' });

  const msgsForB = await asB.query(api.chat.listMessages, { conversationId: cid });
  expect(msgsForB.map((m) => m.text)).toEqual(['Salam, dispo?', 'Oui demain']);
  // fromMe is relative to the viewer.
  expect(msgsForB[0].fromMe).toBe(false);
  expect(msgsForB[1].fromMe).toBe(true);

  const inbox = await asA.query(api.chat.listConversations, {});
  expect(inbox.length).toBe(1);
  expect(inbox[0].otherName).toBe('Bilal');
  expect(inbox[0].lastText).toBe('Oui demain');
});

test('chat: a non-participant cannot read or send', async () => {
  const t = convexTest(schema, modules);
  const a = await t.run((ctx) => ctx.db.insert('users', { name: 'Ali', verified: true }));
  const b = await t.run((ctx) => ctx.db.insert('users', { name: 'Bilal', verified: true }));
  const c = await t.run((ctx) => ctx.db.insert('users', { name: 'Intruder', verified: true }));
  const cid = await t.withIdentity({ subject: a }).mutation(api.chat.openConversation, { otherId: b });

  const asC = t.withIdentity({ subject: c });
  expect(await asC.query(api.chat.listMessages, { conversationId: cid })).toEqual([]);
  await expect(asC.mutation(api.chat.sendMessage, { conversationId: cid, text: 'hi' })).rejects.toThrow();
});
