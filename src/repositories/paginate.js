// Cursor pagination: `cursor` is the id of the last item of the previous page.
// orderBy must end with a unique field (id) so the order is stable.
async function paginate(model, { where, orderBy, include, select, limit, cursor }) {
    const rows = await model.findMany({
        where,
        orderBy,
        ...(include && { include }),
        ...(select && { select }),
        take: limit + 1,
        ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });
    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
}

module.exports = { paginate };
