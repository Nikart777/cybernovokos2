/** A per-constructor history survives step changes; each pool cycles independently. */
export function pickWish(pool: readonly string[], seen: Set<string>, current: string, random = Math.random): string {
    if (!pool.length) return current;
    if (pool.includes(current)) seen.add(current);
    let available = pool.filter((wish) => !seen.has(wish));
    if (!available.length) {
        for (const wish of pool) seen.delete(wish);
        available = pool.filter((wish) => wish !== current);
        if (!available.length) available = [...pool];
    }
    const wish = available[Math.floor(random() * available.length)];
    seen.add(wish);
    return wish;
}
