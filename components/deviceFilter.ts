import type { DeviceConnection, DeviceHealthLevel, DeviceKind } from './deviceStatusParts';

/**
 * 设备筛选（Figma `12709:13045` 抽屉、`12709:13300` 结果页）的选项定义、演示用设备库与匹配逻辑。
 *
 * 同一分组内可多选（命中任一即可），不同分组之间取交集；某个分组一个都没选就不限制该维度。
 */
export type DeviceFilterGroupId =
  | 'deviceType'
  | 'claim'
  | 'arrangement'
  | 'contractType'
  | 'maintenance'
  | 'expiring'
  | 'cloudAgreement'
  | 'cloudDevice'
  | 'ownership'
  | 'online';

export type DeviceFilterOption = { id: string; label: string };
export type DeviceFilterGroup = {
  id: DeviceFilterGroupId;
  options: readonly DeviceFilterOption[];
  title: string;
};
export type DeviceFilterSelection = Partial<Record<DeviceFilterGroupId, readonly string[]>>;

export const deviceFilterGroups: readonly DeviceFilterGroup[] = [
  { id: 'deviceType', options: [{ id: 'elevator', label: '直梯' }, { id: 'escalator', label: '扶梯' }], title: '设备类型' },
  { id: 'claim', options: [{ id: 'claimed', label: '已认领' }, { id: 'unclaimed', label: '未认领' }], title: '认领状态' },
  { id: 'arrangement', options: [{ id: 'arranged', label: '已编排' }, { id: 'unarranged', label: '未编排' }], title: '编排状态' },
  { id: 'contractType', options: [{ id: 'LIS', label: 'LIS' }, { id: 'LIFS', label: 'LIFS' }], title: '合同类型' },
  { id: 'maintenance', options: [{ id: 'valid', label: '维保合同有效' }, { id: 'invalid', label: '维保合同无效' }], title: '维保合同' },
  { id: 'expiring', options: [{ id: 'within30', label: '30天内到期' }], title: '维保合同临期' },
  { id: 'cloudAgreement', options: [{ id: 'has', label: '有云管家协议' }, { id: 'none', label: '无云管家协议' }], title: '云管家协议' },
  { id: 'cloudDevice', options: [{ id: 'cloud', label: '云管家设备' }, { id: 'nonCloud', label: '非云管家设备' }], title: '云管家设备' },
  { id: 'ownership', options: [{ id: 'kone', label: '通力物权' }, { id: 'customer', label: '客户物权' }], title: '云管家物权归属' },
  {
    id: 'online',
    options: [
      { id: 'online', label: '在线' },
      { id: 'disconnected', label: '断连' },
      { id: 'offline', label: '离线' },
      { id: 'offline15', label: '15天未在线' },
    ],
    title: '在线状态',
  },
];

/** 已选条件，按分组与选项的定义顺序排列，供结果页的条件标签使用。 */
export function listSelectedOptions(selection: DeviceFilterSelection) {
  return deviceFilterGroups.flatMap((group) =>
    group.options
      .filter((option) => selection[group.id]?.includes(option.id))
      .map((option) => ({ groupId: group.id, id: option.id, label: option.label })),
  );
}

/** 某个选项在选中 / 取消之间切换，返回新的选择。 */
export function toggleFilterOption(
  selection: DeviceFilterSelection,
  groupId: DeviceFilterGroupId,
  optionId: string,
): DeviceFilterSelection {
  const current = selection[groupId] ?? [];
  const next = current.includes(optionId)
    ? current.filter((id) => id !== optionId)
    : [...current, optionId];
  return { ...selection, [groupId]: next };
}

export type FilterableDevice = {
  abnormalDays?: number;
  address: string;
  allDay: boolean;
  arranged: boolean;
  claimed: boolean;
  cloudAgreement: boolean;
  cloudConnected: boolean;
  cloudDevice: boolean;
  connection?: DeviceConnection;
  contractType: 'LIS' | 'LIFS';
  expiringWithin30Days: boolean;
  healthLevel?: DeviceHealthLevel;
  healthScore?: number;
  id: string;
  kind: DeviceKind;
  maintenanceValid: boolean;
  ownership: 'kone' | 'customer';
  /** 在线状态筛选的归属；超过 15 天未在线的设备同时算作「离线」。 */
  onlineKey?: 'online' | 'disconnected' | 'offline' | 'offline15';
  project: string;
  title: string;
};

/** 设备在每个分组里对应的选项 id（可能不止一个，如 15 天未在线同时属于离线）。 */
function deviceOptionIds(device: FilterableDevice, groupId: DeviceFilterGroupId): readonly string[] {
  switch (groupId) {
    case 'deviceType': return [device.kind];
    case 'claim': return [device.claimed ? 'claimed' : 'unclaimed'];
    case 'arrangement': return [device.arranged ? 'arranged' : 'unarranged'];
    case 'contractType': return [device.contractType];
    case 'maintenance': return [device.maintenanceValid ? 'valid' : 'invalid'];
    case 'expiring': return device.expiringWithin30Days ? ['within30'] : [];
    case 'cloudAgreement': return [device.cloudAgreement ? 'has' : 'none'];
    case 'cloudDevice': return [device.cloudDevice ? 'cloud' : 'nonCloud'];
    case 'ownership': return [device.ownership];
    case 'online':
      if (!device.onlineKey) return [];
      return device.onlineKey === 'offline15' ? ['offline', 'offline15'] : [device.onlineKey];
  }
}

export function matchesDeviceFilters(device: FilterableDevice, selection: DeviceFilterSelection) {
  return deviceFilterGroups.every((group) => {
    const selected = selection[group.id];
    if (!selected || selected.length === 0) return true;
    const own = deviceOptionIds(device, group.id);
    return selected.some((id) => own.includes(id));
  });
}

const projects = [
  { address: '苏州工业园区星湖街218号', name: '生物纳米科技园一期' },
  { address: '苏州工业园区星湖街218号', name: '生物纳米科技园二期' },
  { address: '苏州工业园区苏华路2号', name: '苏州中心广场' },
  { address: '苏州工业园区星湖街328号', name: '星湖街商务楼' },
  { address: '苏州工业园区现代大道88号', name: '现代大道产业园' },
  { address: '苏州工业园区金鸡湖大道1355号', name: '国际科技园三期' },
  { address: '苏州工业园区仁爱路166号', name: '独墅湖高教区公寓' },
  { address: '苏州工业园区涧田路9号', name: '苏州工业园区第一人民医院' },
] as const;
const deviceNames = [
  'B7号L3', 'A座观光梯', 'C座西侧货梯', 'B3号扶梯', 'D座东侧客梯', 'L6 A座西侧临时加装A',
  '1号楼1号梯', '1号楼2号梯', '2号楼南侧扶梯', '地下车库1号梯', '裙楼自动扶梯', '东门厅无障碍梯',
] as const;

/** 固定种子的伪随机数，保证每次渲染得到同一批演示设备。 */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DEVICE_POOL_SIZE = 120;

/**
 * 演示用设备库：属性按固定比例随机分布（已认领约 80%、云管家设备约 80%、在线约 65% 等），
 * 所有筛选选项都有命中项，多个条件组合后结果也不会总是空。
 * 数据来自占位规则，不对应真实设备。
 */
export const devicePool: readonly FilterableDevice[] = (() => {
  const random = createRandom(20261123);
  const chance = (probability: number) => random() < probability;

  return Array.from({ length: DEVICE_POOL_SIZE }, (_, index): FilterableDevice => {
    // 第 9 台固定为「15 天未在线」的云管家设备，保证最小的数据范围（20 台）里每个选项都有命中项。
    const cloudRoll = chance(0.8);
    const cloudDevice = index === 9 || cloudRoll;
    const rolled = random();
    const onlineRoll = index === 9 ? 0.95 : rolled;
    const onlineKey = !cloudDevice
      ? undefined
      : onlineRoll < 0.62 ? 'online'
        : onlineRoll < 0.78 ? 'disconnected'
          : onlineRoll < 0.9 ? 'offline'
            : 'offline15';
    const maintenanceValid = chance(0.85);
    const healthScore = onlineKey === 'online' || onlineKey === 'disconnected'
      ? 55 + Math.floor(random() * 45)
      : undefined;
    const connection: DeviceConnection | undefined = onlineKey === undefined
      ? undefined
      : onlineKey === 'offline15' ? 'offline' : onlineKey;
    const abnormalDays = onlineKey === 'disconnected'
      ? 1 + Math.floor(random() * 10)
      : onlineKey === 'offline'
        ? 3 + Math.floor(random() * 12)
        : onlineKey === 'offline15'
          ? 15 + Math.floor(random() * 30)
          : undefined;
    const project = projects[Math.floor(random() * projects.length)] ?? projects[0];
    const deviceName = deviceNames[Math.floor(random() * deviceNames.length)] ?? deviceNames[0];

    return {
      abnormalDays,
      address: project.address,
      allDay: chance(0.65),
      arranged: chance(0.7),
      claimed: chance(0.8),
      cloudAgreement: cloudDevice ? chance(0.9) : chance(0.4),
      cloudConnected: cloudDevice,
      cloudDevice,
      connection,
      contractType: chance(0.6) ? 'LIS' : 'LIFS',
      expiringWithin30Days: maintenanceValid && chance(0.12),
      healthLevel: healthScore === undefined ? undefined : healthScore >= 90 ? 'healthy' : healthScore >= 70 ? 'attention' : 'risk',
      healthScore,
      id: `filter-device-${index}`,
      kind: chance(0.2) ? 'escalator' : 'elevator',
      maintenanceValid,
      onlineKey,
      ownership: chance(0.65) ? 'kone' : 'customer',
      project: project.name,
      title: `${30267180 + index * 37} | ${deviceName}`,
    };
  });
})();
