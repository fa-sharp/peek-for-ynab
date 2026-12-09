import type { DragEndEvent } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { useCallback } from "react";

import { AccountView, IconButton, Toolbar } from "~components";
import {
  AddTransactionIcon,
  DetailIcon,
  DragItemIcon,
  PinnedItemIcon,
} from "~components/icons/ActionIcons";
import { useNotificationsContext, useStorageContext, useYNABContext } from "~lib/context";
import SavedDraggableItem from "./SavedDraggableItem";
import SavedDragProvider from "./SavedDragProvider";

/** View of user's saved accounts with balances */
export default function SavedAccountsView() {
  const { selectedBudgetData, savedAccountsData, addedTransaction } = useYNABContext();
  const { toggleAccount, editingItems, settings, setPopupState, setAccounts } =
    useStorageContext();
  const { currentAlerts } = useNotificationsContext();

  const onAddTx = useCallback(
    (accountId: string) =>
      setPopupState({
        view: "txAdd",
        txState: { accountId },
      }),
    [setPopupState]
  );
  const onOpenDetail = useCallback(
    (accountId: string) =>
      setPopupState({
        view: "detail",
        detailState: { type: "account", id: accountId },
      }),
    [setPopupState]
  );

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      if (!editingItems || !savedAccountsData || !isSortable(event.operation.source))
        return;

      const savedAccountIds = savedAccountsData.map((a) => a.id);
      const [accountId] = savedAccountIds.splice(event.operation.source.initialIndex, 1);
      savedAccountIds.splice(event.operation.source.index, 0, accountId);

      setAccounts(savedAccountIds);
    },
    [editingItems, savedAccountsData, setAccounts]
  );

  if (!savedAccountsData || !selectedBudgetData || savedAccountsData.length === 0)
    return null;

  const { id: budgetId, currencyFormat } = selectedBudgetData;

  return (
    <SavedDragProvider onDragEnd={onDragEnd}>
      <ul aria-label="Pinned accounts" className="list mb-lg">
        {savedAccountsData.map((account, accountIdx) =>
          !editingItems ? (
            <li key={account.id}>
              <AccountView
                account={account}
                alerts={currentAlerts?.[budgetId]?.accounts[account.id]}
                currencyFormat={currencyFormat}
                settings={settings}
                addedTransaction={addedTransaction}
                actionElementsRight={
                  <AccountToolbar
                    onAddTx={() => onAddTx(account.id)}
                    onOpenDetail={() => onOpenDetail(account.id)}
                  />
                }
              />
            </li>
          ) : (
            <SavedDraggableItem
              key={account.id}
              id={account.id}
              index={accountIdx}
              label={account.name}>
              {(handleRef) => (
                <AccountView
                  key={account.id}
                  account={account}
                  alerts={currentAlerts?.[budgetId]?.accounts[account.id]}
                  currencyFormat={currencyFormat}
                  settings={settings}
                  addedTransaction={addedTransaction}
                  actionElementsLeft={
                    <div className="flex-row gap-sm">
                      <IconButton
                        ref={handleRef}
                        label="Move"
                        className="cursor-grab"
                        icon={<DragItemIcon />}
                      />
                      <IconButton
                        label="Unpin"
                        onClick={() => toggleAccount(account.id)}
                        icon={<PinnedItemIcon />}
                      />
                    </div>
                  }
                  actionElementsRight={
                    <AccountToolbar
                      onAddTx={() => onAddTx(account.id)}
                      onOpenDetail={() => onOpenDetail(account.id)}
                    />
                  }
                />
              )}
            </SavedDraggableItem>
          )
        )}
      </ul>
    </SavedDragProvider>
  );
}

function AccountToolbar({
  onAddTx,
  onOpenDetail,
}: {
  onAddTx: () => void;
  onOpenDetail: () => void;
}) {
  return (
    <Toolbar className="list flex-row gap-sm" aria-label="actions">
      <IconButton
        rounded
        accent
        icon={<AddTransactionIcon />}
        label="Add transaction"
        onClick={onAddTx}
      />
      <IconButton
        accent
        rounded
        icon={<DetailIcon />}
        label="Details/Activity"
        onClick={onOpenDetail}
      />
    </Toolbar>
  );
}
