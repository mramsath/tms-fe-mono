/**
 * Direct Wialon Remote API client — geofence trigger CRUD (no TMS backend rule creation).
 */

/**
 * Local dev: Vite proxies /wialon-api → Wialon.
 * Deployed host: route through tms-admin (nginx cannot proxy POST /wialon-api).
 */
export function resolveWialonBase() {
  const explicit = import.meta.env.VITE_WIALON_API_URL;
  if (explicit) {
    return String(explicit).replace(/\/$/, '');
  }

  const adminApi = import.meta.env.VITE_ADMIN_API || '';
  if (adminApi) {
    return `${adminApi.replace(/\/$/, '')}/wialon/ajax`;
  }

  return '/wialon-api';
}

function resolveWialonImportUrl(sid) {
  const base = resolveWialonBase();
  if (base.includes('/admin/api/wialon/ajax')) {
    return `${base}/import?sid=${encodeURIComponent(sid)}`;
  }
  return `${base}?svc=exchange/import_messages&sid=${encodeURIComponent(sid)}`;
}

function buildAuthHeaders(extra = {}) {
  const headers = { ...extra };
  const authToken = localStorage.getItem('authToken');
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}

const SESSION_KEY = 'wialon_trigger_sid';
const TOKEN_KEY = 'wialon_trigger_token';
const RESOURCE_KEY = 'wialon_trigger_resource_id';

export const NOTIFICATION_TYPES = {
  ENTRY: 'ENTRY',
  EXIT: 'EXIT',
};

const TYPE_CONFIG = {
  [NOTIFICATION_TYPES.ENTRY]: {
    label: 'Geofence Entry',
    triggerType: 0,
    namePrefix: 'trigger-entry',
    txt: 'NOTIFICATION_TYPE=ENTRY, UNIT=%UNIT%, ZONE=%ZONE%, POS_TIME=%POS_TIME%, SPEED=%SPEED%, LOCATION=%LOCATION%',
  },
  [NOTIFICATION_TYPES.EXIT]: {
    label: 'Geofence Exit',
    triggerType: 1,
    namePrefix: 'trigger-exit',
    txt: 'NOTIFICATION_TYPE=EXIT, UNIT=%UNIT%, ZONE=%ZONE%, POS_TIME=%POS_TIME%, SPEED=%SPEED%, LOCATION=%LOCATION%',
  },
};

export function getDefaultGeofenceCallbackUrl() {
  const adminApi = import.meta.env.VITE_ADMIN_API || '';
  if (!adminApi) {
    return 'https://api.admin.dev.tms.kainglobe.com/notifications/geofence/callback';
  }
  const base = adminApi.replace(/\/admin\/api\/?$/, '');
  return `${base}/notifications/geofence/callback`;
}

export const getStoredConfig = () => ({
  token: localStorage.getItem(TOKEN_KEY) || '',
  resourceId: localStorage.getItem(RESOURCE_KEY) || '',
  sid: localStorage.getItem(SESSION_KEY) || '',
});

export const saveConfig = ({ token, resourceId, sid }) => {
  if (token != null) localStorage.setItem(TOKEN_KEY, token);
  if (resourceId != null) localStorage.setItem(RESOURCE_KEY, resourceId);
  if (sid != null) localStorage.setItem(SESSION_KEY, sid);
};

async function wialonCall(svc, params, sid, method = 'POST') {
  const wialonBase = resolveWialonBase();
  const body = new URLSearchParams();
  body.set('svc', svc);
  body.set('params', typeof params === 'string' ? params : JSON.stringify(params));
  if (sid) body.set('sid', sid);

  const response = await fetch(wialonBase, {
    method,
    headers: buildAuthHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    }),
    body: method === 'POST' ? body.toString() : undefined,
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(
      `Wialon request failed (HTTP ${response.status}): ${text.slice(0, 200)}`
    );
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Invalid Wialon response: ${text.slice(0, 200)}`);
  }

  if (data.error) {
    const msg = data.reason || data.message || `Wialon error ${data.error}`;
    throw new Error(msg);
  }
  return data;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseNotificationId(result) {
  if (Array.isArray(result)) {
    if (typeof result[0] === 'number') return result[0];
    if (result[1]?.id != null) return Number(result[1].id);
  }
  if (result?.id != null) return Number(result.id);
  return null;
}

/** Unique key for unit + zone + entry|exit */
export function buildTriggerKey(unitId, zoneId, notificationType) {
  return `${unitId}:${zoneId}:${notificationType}`;
}

/**
 * Parse Wialon geozone reference formats:
 * - zoneId:createTime (same resource, canonical on read)
 * - resourceId_zoneId:createTime (create / cross-resource)
 * - resourceId_zoneId
 */
function parseAllZoneIdsFromGeozoneRef(geozoneRef, resourceId) {
  if (geozoneRef == null || geozoneRef === '') return [];
  return String(geozoneRef)
    .split(',')
    .map((part) => parseZoneIdFromGeozoneRef(part.trim(), resourceId))
    .filter((id) => id != null);
}

function formatEntityList(names, maxVisible = 2) {
  if (!names?.length) return '—';
  if (names.length <= maxVisible) return names.join(', ');
  return `${names.slice(0, maxVisible).join(', ')} +${names.length - maxVisible} more`;
}

function parseZoneIdFromGeozoneRef(geozoneRef, resourceId) {
  if (geozoneRef == null || geozoneRef === '') return null;
  const first = String(geozoneRef).split(',')[0].trim();
  if (!first) return null;

  const rid = Number(resourceId);

  // zoneId:createTime — e.g. "15:1705315800"
  const sameResourceMatch = first.match(/^(\d+):(\d+)$/);
  if (sameResourceMatch) {
    const zoneId = Number(sameResourceMatch[1]);
    return Number.isFinite(zoneId) ? zoneId : null;
  }

  // itemId_zoneId[:createTime] — e.g. "1255_1:1679329344" or "29174436_101"
  const crossResourceMatch = first.match(/^(\d+)_(\d+)(?::\d+)?$/);
  if (crossResourceMatch) {
    const zoneId = Number(crossResourceMatch[2]);
    return Number.isFinite(zoneId) ? zoneId : null;
  }

  // Legacy prefix match when resource id is known
  if (Number.isFinite(rid)) {
    const prefix = `${rid}_`;
    if (first.startsWith(prefix)) {
      const rest = first.slice(prefix.length);
      const zonePart = rest.split(':')[0];
      const zoneId = Number(zonePart);
      return Number.isFinite(zoneId) ? zoneId : null;
    }
  }

  const plain = Number(first.split(':')[0]);
  return Number.isFinite(plain) ? plain : null;
}

function notificationTypeFromTriggerType(triggerType) {
  const t = Number(triggerType);
  if (t === 1) return NOTIFICATION_TYPES.EXIT;
  if (t === 0) return NOTIFICATION_TYPES.ENTRY;
  return null;
}

function extractGeozoneIds(triggerParams) {
  if (!triggerParams) return '';
  return triggerParams.geozone_ids || triggerParams.geozones_list || '';
}

function extractCallbackUrl(notification) {
  const actions = notification?.act;
  if (!Array.isArray(actions)) return '';
  const push = actions.find((a) => a?.t === 'push_messages');
  return push?.p?.url || '';
}

function normalizeNotificationEntries(raw) {
  if (!raw) return [];

  if (Array.isArray(raw)) {
    const entries = [];
    for (let i = 0; i < raw.length; i++) {
      const item = raw[i];
      if (Array.isArray(item) && item.length >= 2) {
        entries.push({ id: Number(item[0]), ...item[1] });
        continue;
      }
      if (item != null && typeof item === 'object' && item.id != null) {
        entries.push(item);
        continue;
      }
      // Flat [id, props, id, props, ...] shape from some Wialon endpoints
      if (typeof item === 'number' && raw[i + 1] != null && typeof raw[i + 1] === 'object') {
        entries.push({ id: Number(item), ...raw[i + 1] });
        i += 1;
      }
    }
    return entries;
  }

  if (typeof raw === 'object') {
    return Object.entries(raw).map(([id, data]) => ({
      id: Number(id),
      ...(typeof data === 'object' && data != null ? data : {}),
    }));
  }

  return [];
}

export function parseGeofenceTrigger(notification, resourceId, unitsById, zonesById) {
  if (!notification) return null;

  const trigger = notification.trg;
  if (!trigger || trigger.t !== 'geozone') return null;

  const triggerParams = trigger.p || {};
  const triggerType = triggerParams.type;
  const notificationType = notificationTypeFromTriggerType(triggerType);
  if (!notificationType) return null;

  const geozoneRef = extractGeozoneIds(triggerParams);
  const zoneIds = parseAllZoneIdsFromGeozoneRef(geozoneRef, Number(resourceId));
  if (zoneIds.length === 0) return null;

  const unitIds = Array.isArray(notification.un)
    ? notification.un.map(Number).filter(Number.isFinite)
    : [];
  if (unitIds.length === 0) return null;

  const unitNames = unitIds.map(
    (id) => unitsById?.get(id)?.unitName || `Unit ${id}`
  );
  const zoneNames = zoneIds.map(
    (id) => zonesById?.get(id)?.zoneName || `Zone ${id}`
  );

  return {
    notificationId: notification.id,
    name: notification.n || `Trigger ${notification.id}`,
    notificationType,
    triggerType: Number(triggerType),
    unitIds,
    unitNames,
    zoneIds,
    zoneNames,
    unitId: unitIds[0],
    unitName: formatEntityList(unitNames),
    zoneId: zoneIds[0],
    zoneName: formatEntityList(zoneNames),
    geozoneLogic: triggerParams.lo || 'OR',
    callbackUrl: extractCallbackUrl(notification),
    textTemplate: notification.txt || '',
    enabled: !(Number(notification.fl) & 2),
    raw: notification,
  };
}

export async function listGeofenceTriggers(sid, resourceId, units = [], zones = []) {
  const data = await wialonCall(
    'resource/get_notification_data',
    { itemId: Number(resourceId) },
    sid
  );

  const unitsById = new Map(units.map((u) => [u.wialonUnitId, u]));
  const zonesById = new Map(zones.map((z) => [z.wialonZoneId, z]));
  const entries = normalizeNotificationEntries(data);

  const triggers = [];
  const seen = new Set();

  for (const entry of entries) {
    const parsed = parseGeofenceTrigger(entry, resourceId, unitsById, zonesById);
    if (!parsed) continue;
    const key = `notif:${parsed.notificationId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    triggers.push(parsed);
  }

  triggers.sort((a, b) => {
    const byUnit = a.unitName.localeCompare(b.unitName);
    if (byUnit !== 0) return byUnit;
    const byZone = a.zoneName.localeCompare(b.zoneName);
    if (byZone !== 0) return byZone;
    return a.notificationType.localeCompare(b.notificationType);
  });

  return { triggers, rawCount: entries.length };
}

export async function getNotificationById(sid, resourceId, notificationId) {
  const data = await wialonCall(
    'resource/get_notification_data',
    { itemId: Number(resourceId), col: [Number(notificationId)] },
    sid
  );
  const entries = normalizeNotificationEntries(data);
  return entries[0] || null;
}

export async function login(token) {
  const data = await wialonCall('token/login', { token }, null);
  if (!data.eid) {
    throw new Error('Login failed — no session id (eid)');
  }
  saveConfig({ token, sid: data.eid });
  return data.eid;
}

export async function searchUnits(sid) {
  const data = await wialonCall(
    'core/search_items',
    {
      spec: {
        itemsType: 'avl_unit',
        propName: 'sys_name',
        propValueMask: '*',
        sortType: 'sys_name',
      },
      force: 1,
      flags: 257,
      from: 0,
      to: 0,
    },
    sid
  );

  const items = data.items || [];
  return items.map((item) => ({
    wialonUnitId: item.id,
    unitName: item.nm || item.sys_name || `Unit ${item.id}`,
  }));
}

function parseZoneList(raw, resourceId) {
  if (!raw) return [];

  const zones = [];
  const push = (zone) => {
    if (!zone || zone.id == null) return;
    const points = zone.p || [];
    const first = points[0] || {};
    zones.push({
      wialonZoneId: zone.id,
      zoneName: zone.n || `Zone ${zone.id}`,
      zoneType: zone.t,
      resourceId: Number(resourceId),
      centerLatitude: first.y ?? null,
      centerLongitude: first.x ?? null,
      radiusMeters: first.r ?? null,
      creationTime: zone.ct ?? zone.mt ?? null,
    });
  };

  if (Array.isArray(raw)) {
    raw.forEach(push);
  } else if (typeof raw === 'object') {
    Object.values(raw).forEach(push);
  }
  return zones;
}

export async function loadZones(sid, resourceId) {
  const data = await wialonCall(
    'resource/get_zone_data',
    { itemId: Number(resourceId), flags: 0 },
    sid
  );
  return parseZoneList(data, resourceId);
}

export async function loadZoneById(sid, resourceId, zoneId) {
  const data = await wialonCall(
    'resource/get_zone_data',
    { itemId: Number(resourceId), col: [Number(zoneId)], flags: 0 },
    sid
  );
  const zones = parseZoneList(data, resourceId);
  return zones[0] || null;
}

function resolveZoneCreationTime(zone) {
  const ct = zone?.creationTime ?? zone?.ct ?? zone?.mt;
  if (ct == null || ct === '') return null;
  const numeric = Number(ct);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

/** Wialon geofence reference: resourceId_zoneId or resourceId_zoneId:createTime */
export function buildGeozoneRef(resourceId, zoneId, creationTime) {
  const rid = Number(resourceId);
  const zid = Number(zoneId);
  if (!Number.isFinite(rid) || !Number.isFinite(zid)) return '';

  const ct = creationTime != null ? Number(creationTime) : null;
  if (ct != null && Number.isFinite(ct) && ct > 0) {
    return `${rid}_${zid}:${ct}`;
  }
  return `${rid}_${zid}`;
}

function buildGeozoneRefsString(resourceId, zones) {
  return zones
    .map((z) => buildGeozoneRef(resourceId, z.wialonZoneId, resolveZoneCreationTime(z)))
    .filter(Boolean)
    .join(',');
}

export function buildNotificationParams({
  resourceId,
  unitIds,
  zones,
  unitId,
  zone,
  notificationType,
  webhookUrl,
  notificationId = 0,
  callMode = 'create',
  name,
  textTemplate,
  enabled = true,
  existingRaw,
  geozoneLogic = 'OR',
}) {
  const cfg = TYPE_CONFIG[notificationType];
  const now = Math.floor(Date.now() / 1000);
  const callbackUrl = webhookUrl?.trim() || getDefaultGeofenceCallbackUrl();

  const resolvedUnitIds = (
    unitIds?.length
      ? unitIds
      : unitId != null
        ? [unitId]
        : existingRaw?.un || []
  )
    .map(Number)
    .filter(Number.isFinite);

  const resolvedZones = zones?.length ? zones : zone ? [zone] : [];

  let geozoneIdsStr = '';
  if (resolvedZones.length) {
    geozoneIdsStr = buildGeozoneRefsString(resourceId, resolvedZones);
  } else if (existingRaw?.trg?.p) {
    geozoneIdsStr = extractGeozoneIds(existingRaw.trg.p);
  }

  if (!geozoneIdsStr && callMode !== 'delete') {
    throw new Error(
      'Could not build geofence references — ensure selected geofences exist on this resource'
    );
  }

  const base = existingRaw
    ? { ...existingRaw }
    : {
        ta: now,
        td: 0,
        ma: 0,
        mmtd: 3600,
        cdt: 0,
        mast: 0,
        mpst: 0,
        cp: 3600,
        tz: 134237528,
        la: 'en',
        sch: { f1: 0, f2: 0, t1: 0, t2: 0, m: 0, y: 0, w: 0 },
      };

  const triggerParams = {
    ...(existingRaw?.trg?.p || {}),
    geozone_ids: geozoneIdsStr,
    geozones_list: geozoneIdsStr,
    type: cfg.triggerType,
    include_lbs: 0,
  };
  if (resolvedZones.length > 1 || geozoneIdsStr.includes(',')) {
    triggerParams.lo = geozoneLogic;
  }

  const zoneCount = resolvedZones.length || geozoneIdsStr.split(',').filter(Boolean).length;
  const defaultName = `${cfg.namePrefix}-${resolvedUnitIds.length}u-${zoneCount}z-${now}`;

  const flags = Number(base.fl || 0);
  const fl = enabled ? flags & ~2 : flags | 2;

  return {
    ...base,
    itemId: Number(resourceId),
    id: Number(notificationId),
    callMode,
    n: name || defaultName,
    txt: textTemplate || cfg.txt,
    fl,
    un: resolvedUnitIds,
    trg: {
      t: 'geozone',
      p: triggerParams,
    },
    act: [
      {
        t: 'push_messages',
        p: {
          url: callbackUrl,
          get: 0,
        },
      },
    ],
  };
}

export async function createGeofenceNotification(sid, options) {
  const params = buildNotificationParams(options);
  const geozoneRefs = params?.trg?.p?.geozone_ids;
  options.onStep?.(`Geofence refs → ${geozoneRefs || '(empty)'}`);
  const result = await wialonCall('resource/update_notification', params, sid);
  return { notificationId: parseNotificationId(result), params };
}

export async function updateGeofenceNotification(sid, options) {
  const existing = options.existingRaw
    || (await getNotificationById(sid, options.resourceId, options.notificationId));
  if (!existing) {
    throw new Error(`Notification ${options.notificationId} not found`);
  }

  const params = buildNotificationParams({
    ...options,
    unitIds: options.unitIds,
    zones: options.zones,
    unitId: options.unitId,
    zone: options.zone,
    geozoneLogic: options.geozoneLogic,
    existingRaw: existing,
    callMode: 'update',
    notificationId: options.notificationId,
  });
  await wialonCall('resource/update_notification', params, sid);
  return params;
}

export async function deleteNotification(sid, resourceId, notificationId) {
  return wialonCall(
    'resource/update_notification',
    { itemId: Number(resourceId), id: Number(notificationId), callMode: 'delete' },
    sid
  );
}

function offsetDegrees(meters) {
  return ((meters || 500) * 2) / 111_000;
}

export function computeTriggerPositions(zone, triggerType) {
  const lat = zone.centerLatitude;
  const lon = zone.centerLongitude;
  if (lat == null || lon == null) {
    throw new Error('Zone has no center coordinates — cannot move vehicle for trigger');
  }

  const delta = offsetDegrees(zone.radiusMeters || 500);
  const inside = { lat, lon };
  const outside = { lat: lat + delta, lon: lon + delta };

  const isExit = triggerType === 1;
  return isExit
    ? { first: inside, second: outside }
    : { first: outside, second: inside };
}

function buildWlnLine(lon, lat, timeSec) {
  return `REG;${timeSec};${lon};${lat};40;0;;;;;`;
}

export async function sendUnitPosition(sid, unitId, lat, lon) {
  await wialonCall(
    'unit/send_cmd',
    {
      itemId: Number(unitId),
      commandType: 'send_position',
      commandName: 'send_position',
      linkType: 'vrt',
      param: `${lat},${lon}`,
      timeout: 60,
      flags: 0,
    },
    sid
  );
}

export async function importPositionMessages(sid, unitId, positions) {
  const baseTime = Math.floor(Date.now() / 1000);
  const lines = positions.map((pos, i) =>
    buildWlnLine(pos.lon, pos.lat, baseTime + i * 5)
  );
  const wlnContent = `${lines.join('\n')}\n`;

  const eventHash = `sim_${Date.now()}`;
  const blob = new Blob([wlnContent], { type: 'text/plain' });
  const form = new FormData();
  form.append(
    'params',
    JSON.stringify({ itemId: Number(unitId), eventHash, dontMarkImported: 1 })
  );
  form.append('eventHash', eventHash);
  form.append('messages_filter_import_file', blob, 'sim_positions.wln');

  const url = resolveWialonImportUrl(sid);
  const response = await fetch(url, {
    method: 'POST',
    headers: buildAuthHeaders(),
    body: form,
  });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Import failed: ${text.slice(0, 200)}`);
  }
  if (data.error) {
    throw new Error(data.reason || `Import error ${data.error}`);
  }
  return data;
}

async function moveUnitForGeofenceTrigger(sid, unitId, positions, onStep) {
  const [first, second] = positions;
  try {
    onStep?.(
      `Sending position 1 (${first.lat.toFixed(5)}, ${first.lon.toFixed(5)}) via virtual channel…`
    );
    await sendUnitPosition(sid, unitId, first.lat, first.lon);
    await sleep(2500);
    onStep?.(
      `Sending position 2 (${second.lat.toFixed(5)}, ${second.lon.toFixed(5)}) via virtual channel…`
    );
    await sendUnitPosition(sid, unitId, second.lat, second.lon);
    onStep?.('Positions sent — Wialon should evaluate the geofence trigger.');
    return 'send_cmd';
  } catch (sendErr) {
    onStep?.(`Virtual send failed (${sendErr.message}) — trying WLN import…`);
    await importPositionMessages(sid, unitId, positions);
    onStep?.('WLN messages imported — Wialon should evaluate the geofence trigger.');
    return 'import';
  }
}

/** Load and merge zone metadata for one or more geofence IDs. */
export async function resolveZonesByIds(sid, resourceId, zoneIds, zonesById) {
  const numericZoneIds = (Array.isArray(zoneIds) ? zoneIds : [zoneIds])
    .map(Number)
    .filter(Number.isFinite);

  const freshZones = (
    await Promise.all(
      numericZoneIds.map(async (zoneId) => {
        const cached = zonesById?.get(zoneId);
        const loaded = await loadZoneById(sid, resourceId, zoneId);
        if (!loaded && !cached) return null;
        const merged = { ...(cached || {}), ...(loaded || {}) };
        merged.creationTime =
          resolveZoneCreationTime(merged) ?? resolveZoneCreationTime(cached);
        return merged.wialonZoneId != null ? merged : null;
      })
    )
  ).filter(Boolean);

  return { numericZoneIds, freshZones };
}

/** Create one Wialon rule with multiple vehicles and geofences (single API call). */
export async function createGeofenceTrigger({
  sid,
  resourceId,
  unitIds,
  zoneIds,
  zonesById,
  notificationType,
  webhookUrl,
  onStep,
  fireAfterCreate = true,
  geozoneLogic = 'OR',
}) {
  const numericUnitIds = unitIds.map(Number).filter(Number.isFinite);
  const numericZoneIds = zoneIds.map(Number).filter(Number.isFinite);

  if (!numericUnitIds.length) {
    throw new Error('Select at least one vehicle');
  }
  if (!numericZoneIds.length) {
    throw new Error('Select at least one geofence');
  }

  const effectiveWebhook = webhookUrl?.trim() || getDefaultGeofenceCallbackUrl();
  onStep?.(
    `Creating 1 rule · ${numericUnitIds.length} vehicle(s) · ${numericZoneIds.length} geofence(s) · callback: ${effectiveWebhook}`
  );

  onStep?.('Refreshing geofence metadata…');
  const { freshZones } = await resolveZonesByIds(sid, resourceId, numericZoneIds, zonesById);

  if (!freshZones.length) {
    throw new Error('No geofences found for the selected IDs');
  }

  if (freshZones.length < numericZoneIds.length) {
    onStep?.(
      `Warning: resolved ${freshZones.length}/${numericZoneIds.length} geofence(s) — missing zones were skipped`
    );
  }

  onStep?.('Creating Wialon notification rule…');
  const { notificationId } = await createGeofenceNotification(sid, {
    resourceId,
    unitIds: numericUnitIds,
    zones: freshZones,
    notificationType,
    webhookUrl,
    geozoneLogic,
    onStep,
  });
  onStep?.(`Rule created (id: ${notificationId})`);

  const cfg = TYPE_CONFIG[notificationType];
  if (fireAfterCreate) {
    const testUnitId = numericUnitIds[0];
    const testZone = freshZones[0];
    const positions = Object.values(computeTriggerPositions(testZone, cfg.triggerType));
    onStep?.(
      `Test fire: ${cfg.triggerType === 1 ? 'inside → outside (exit)' : 'outside → inside (entry)'} ` +
        `using first vehicle + first geofence…`
    );
    await moveUnitForGeofenceTrigger(sid, testUnitId, positions, onStep);
  }

  return {
    notificationId,
    unitIds: numericUnitIds,
    zoneIds: freshZones.map((z) => z.wialonZoneId),
    notificationType,
  };
}

/** @deprecated Use createGeofenceTrigger — one rule per call */
export async function createGeofenceTriggersBatch(options) {
  const { combinations, ...rest } = options;
  if (!combinations?.length) {
    throw new Error('No trigger selection');
  }
  const unitIds = [...new Set(combinations.map((c) => c.unitId))];
  const zoneIds = [...new Set(combinations.map((c) => c.zoneId))];
  const result = await createGeofenceTrigger({
    ...rest,
    unitIds,
    zoneIds,
    notificationType: combinations[0].notificationType,
  });
  return { results: [result] };
}

export async function fireExistingTrigger(sid, resourceId, trigger, zonesById, onStep) {
  const unitId = trigger.unitIds?.[0] ?? trigger.unitId;
  const zoneId = trigger.zoneIds?.[0] ?? trigger.zoneId;
  const zone = zonesById.get(zoneId)
    || (await loadZoneById(sid, resourceId, zoneId));
  if (!zone) {
    throw new Error(`Geofence ${zoneId} not found`);
  }

  const cfg = TYPE_CONFIG[trigger.notificationType];
  const prefix = `[Fire #${trigger.notificationId}] `;
  const positions = Object.values(computeTriggerPositions(zone, cfg.triggerType));
  onStep?.(
    `${prefix}${
      cfg.triggerType === 1 ? 'inside → outside (exit)…' : 'outside → inside (enter)…'
    } (vehicle ${unitId}, geofence ${zone.zoneName})`
  );
  await moveUnitForGeofenceTrigger(sid, unitId, positions, (msg) =>
    onStep?.(`${prefix}${msg}`)
  );
}

/** @deprecated Use createGeofenceTrigger */
export async function createGeofenceTriggers({
  sid,
  resourceId,
  unitId,
  zones,
  notificationType,
  webhookUrl,
  onStep,
}) {
  const zoneList = Array.isArray(zones) ? zones : [zones];
  const zonesById = new Map(zoneList.map((z) => [z.wialonZoneId, z]));
  const result = await createGeofenceTrigger({
    sid,
    resourceId,
    unitIds: [Number(unitId)],
    zoneIds: zoneList.map((z) => z.wialonZoneId),
    zonesById,
    notificationType,
    webhookUrl,
    onStep,
  });
  return { results: [result] };
}

export { TYPE_CONFIG };
