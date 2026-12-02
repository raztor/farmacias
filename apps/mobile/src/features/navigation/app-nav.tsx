import { FOCUS_RING_CLASSES, cn, webAria } from "@repo/ui";
import { Link, usePathname } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { useAuthState } from "../auth";
import { useCartItemCount } from "../cart";
import { NAV_ITEMS, activeNavHref, navLabel, type NavItem } from "./nav-items";

type NavLinkProps = Readonly<{ item: NavItem; label: string; active: boolean }>;

function NavLink({ item, label, active }: NavLinkProps) {
  return (
    <Link href={item.href} asChild>
      <Pressable
        role="link"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
        {...webAria({ "aria-current": active ? "page" : false })}
        testID={item.testID}
        className={cn(
          "min-h-14 grow basis-1/4 items-center justify-center px-1 py-2",
          FOCUS_RING_CLASSES,
        )}
      >
        <View
          className={cn(
            "min-h-10 items-center justify-center rounded-full px-4 py-2",
            active && "bg-accent dark:bg-accent-dark",
          )}
        >
          <Text
            className={cn(
              "text-center text-sm",
              active
                ? "font-bold text-accent-foreground underline dark:text-accent-foreground-dark"
                : "font-medium text-muted-foreground dark:text-muted-foreground-dark",
            )}
          >
            {label}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

/** Main navigation bar (bottom): catalog, cart, my orders and account. */
export function AppNav() {
  const pathname = usePathname();
  const { isSignedIn } = useAuthState();
  const cartItemCount = useCartItemCount(isSignedIn);
  const active = activeNavHref(pathname);

  return (
    <View
      role="navigation"
      aria-label="Navegación principal"
      className="flex-row flex-wrap border-t border-border bg-card pb-safe px-safe shadow-sm dark:border-border-dark dark:bg-card-dark"
    >
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.href}
          item={item}
          label={navLabel(item, cartItemCount)}
          active={item.href === active}
        />
      ))}
    </View>
  );
}
