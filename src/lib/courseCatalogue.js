const legacyCourseColumns = [
  "id",
  "name",
  "course_code",
  "department",
  "level",
  "duration",
  "entry_requirements",
  "description",
];

const currentCourseColumns = [
  ...legacyCourseColumns,
  "examining_body",
  "study_mode",
  "intake",
  "verification_status",
];

function isMissingOptionalCatalogueColumn(error) {
  const message = String(error?.message ?? "").toLowerCase();
  const optionalColumns = ["examining_body", "study_mode", "intake", "verification_status"];
  const namesOptionalColumn = optionalColumns.some((column) => message.includes(column));

  return namesOptionalColumn && (
    error?.code === "42703"
    || error?.code === "PGRST204"
    || message.includes("schema cache")
    || message.includes("does not exist")
    || message.includes("could not find")
  );
}

/**
 * Read public courses through the database's published-course policy.
 * Older deployments may not yet have the optional catalogue review columns.
 */
export async function loadPublishedCourses(client) {
  if (!client) return { data: null, error: new Error("Course catalogue client is unavailable.") };

  const currentResult = await client
    .from("courses")
    .select(currentCourseColumns.join(", "))
    .eq("published", true)
    .eq("verification_status", "approved")
    .order("name", { ascending: true });

  if (!currentResult.error || !isMissingOptionalCatalogueColumn(currentResult.error)) {
    return currentResult;
  }

  return client
    .from("courses")
    .select(legacyCourseColumns.join(", "))
    .eq("published", true)
    .order("name", { ascending: true });
}
