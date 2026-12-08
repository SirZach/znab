import { Link } from "@tanstack/react-router";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible";
import { ChevronDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export type SidebarAccount = { id: number; name: string; balance: number };

/** One collapsible section of accounts, with what the section is worth. */
export function SidebarAccountGroup({
  label,
  accounts,
  budgetId,
  defaultOpen = true,
}: {
  label: string;
  accounts: SidebarAccount[];
  budgetId: string;
  defaultOpen?: boolean;
}) {
  // What the section is worth, which is the figure the sidebar was missing.
  // Summed from the same balances the rows show, so the two cannot disagree.
  const total = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <Collapsible defaultOpen={defaultOpen} className="mt-3 flex flex-col gap-1">
      <CollapsibleTrigger className="w-full gap-1 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground [&:not([data-open])>svg]:-rotate-90">
        <ChevronDown className="size-3.5 shrink-0 transition-transform" />
        <span className="truncate">{label}</span>
        {/* Kept on the header while the section is shut, since a closed group
            that still says what it holds is the point of collapsing one. */}
        <span className="ml-auto shrink-0 tabular-nums normal-case tracking-normal">
          {formatCurrency(total)}
        </span>
      </CollapsibleTrigger>

      <CollapsiblePanel className="flex flex-col gap-1">
        {accounts.map((account) => (
          <Link
            key={account.id}
            data-slot="zs-nav-item"
            to="/budgets/$budgetId/accounts/$accountId"
            params={{ budgetId, accountId: String(account.id) }}
            // The register applies defaults for its filter and its sort, so its
            // URL always carries search parameters this link does not, and a
            // match that counted them would never hold.
            activeOptions={{ includeSearch: false }}
          >
            <span className="min-w-0 truncate">{account.name}</span>
            <span className="ml-auto shrink-0 text-xs tabular-nums opacity-70">
              {formatCurrency(account.balance)}
            </span>
          </Link>
        ))}
      </CollapsiblePanel>
    </Collapsible>
  );
}
