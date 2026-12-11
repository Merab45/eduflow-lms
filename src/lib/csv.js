/** Download a UTF-8 CSV document with escaped values. */
export function downloadCsv(filename, columns, records) {
  const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const lines = [
    columns.map(([label]) => quote(label)).join(","),
    ...records.map((record) => columns.map(([, key]) => quote(record[key])).join(",")),
  ];
  const file = new Blob([`\uFEFF${lines.join("\r\n")}`], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
