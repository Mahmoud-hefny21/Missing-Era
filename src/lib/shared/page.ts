export type Filters = {
  query: string;
  status: string;
  group: string;
  page: number;
  reverse: boolean;
};
export const initial: Filters = {
  query: "",
  status: "",
  group: "",
  page: 0,
  reverse: false,
};
export const size = 10;

// The extra record signals a next page and must never reach the client.
export function pageOf<Row, Item>(rows: Row[], render: (row: Row) => Item) {
  return { more: rows.length > size, items: rows.slice(0, size).map(render) };
}
