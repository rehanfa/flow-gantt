export function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export function updateById(tasks, id, updater) {
  const now = new Date().toISOString();
  return tasks.map((t) => {
    if (t.id === id) return { ...updater(t), updatedAt: now };
    if (t.children?.length) return { ...t, children: updateById(t.children, id, updater) };
    return t;
  });
}

export function deleteById(tasks, id) {
  return tasks
    .filter((t) => t.id !== id)
    .map((t) => (t.children?.length ? { ...t, children: deleteById(t.children, id) } : t));
}

export function addChild(tasks, parentId, child) {
  return tasks.map((t) => {
    if (t.id === parentId) return { ...t, children: [...(t.children || []), child] };
    if (t.children?.length) return { ...t, children: addChild(t.children, parentId, child) };
    return t;
  });
}

export function collectAll(tasks) {
  const out = [];
  (tasks || []).forEach((t) => {
    out.push(t);
    if (t.children?.length) out.push(...collectAll(t.children));
  });
  return out;
}

export function sortByDate(tasks) {
  return [...tasks].sort((a, b) => {
    if (!a.startDate && !b.startDate) return 0;
    if (!a.startDate) return 1;
    if (!b.startDate) return -1;
    return a.startDate.localeCompare(b.startDate);
  });
}

export function normalizeTaskTree(tasks) {
  const processed = tasks.map((t) => {
    const kids = t.children || [];
    if (!kids.length) return t;

    const normalizedKids = normalizeTaskTree(kids);
    const sortedKids = sortByDate(normalizedKids);
    const starts = sortedKids.map((c) => c.startDate).filter(Boolean);
    const ends = sortedKids.map((c) => c.endDate).filter(Boolean);

    return {
      ...t,
      children: sortedKids,
      startDate: starts.length ? starts.sort()[0] : t.startDate || null,
      endDate: ends.length ? ends.sort().slice(-1)[0] : t.endDate || null,
    };
  });

  return sortByDate(processed);
}
