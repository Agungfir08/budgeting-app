import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export interface FinalizeNavigateArgs {
  session?: { currentTask?: unknown } | null;
  decorateUrl: (url: string) => string;
}

export function createAuthNavigate(
  router: AppRouterInstance,
  destinationPath = "/home"
) {
  return ({ session, decorateUrl }: FinalizeNavigateArgs) => {
    if (session?.currentTask) {
      return;
    }

    const destination = decorateUrl(destinationPath);
    if (destination.startsWith("http")) {
      window.location.href = destination;
    } else {
      router.push(destination);
      router.refresh();
    }
  };
}
