export const theaterKeys = {
  all: ["theaters"] as const,
  lists: () => [...theaterKeys.all, "list"] as const,
  list: () => [...theaterKeys.lists()] as const,
  details: () => [...theaterKeys.all, "detail"] as const,
  detail: (id: number) => [...theaterKeys.details(), id] as const,
  layouts: () => [...theaterKeys.all, "layout"] as const,
  layout: (id: number) => [...theaterKeys.layouts(), id] as const,
};
