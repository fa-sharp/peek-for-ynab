import type { DragEndEvent } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { useCallback } from "react";

import { CategoryView, IconButton, Toolbar } from "~components";
import {
  AddCCPaymentIcon,
  AddTransactionIcon,
  DetailIcon,
  DragItemIcon,
  PinnedItemIcon,
} from "~components/icons/ActionIcons";
import type { Account, Category } from "~lib/api/client";
import { useNotificationsContext, useStorageContext, useYNABContext } from "~lib/context";
import { findCCAccount, millisToStringValue } from "~lib/utils";
import SavedDraggableItem from "./SavedDraggableItem";
import SavedDragProvider from "./SavedDragProvider";

/** View of user's saved categories with balances */
export default function SavedCategoriesView() {
  const { toggleCategory, settings, editingItems, setCategories } = useStorageContext();
  const {
    accountsData,
    selectedBudgetData,
    savedCategoriesData,
    addedTransaction,
    movedTransaction,
  } = useYNABContext();
  const { setPopupState } = useStorageContext();
  const { currentAlerts } = useNotificationsContext();

  const onAddTx = useCallback(
    (categoryId: string) =>
      setPopupState({
        view: "txAdd",
        txState: { categoryId },
      }),
    [setPopupState]
  );
  const onOpenDetail = useCallback(
    (categoryId: string) =>
      setPopupState({
        view: "detail",
        detailState: { type: "category", id: categoryId },
      }),
    [setPopupState]
  );
  const onAddCcPayment = useCallback(
    (category: Category, ccAccount: Account) =>
      setPopupState({
        view: "txAdd",
        txState: {
          isTransfer: true,
          amount:
            category.balance >= 0
              ? millisToStringValue(category.balance, selectedBudgetData?.currencyFormat)
              : undefined,
          amountType: "Inflow",
          accountId: ccAccount.id,
        },
      }),
    [setPopupState, selectedBudgetData?.currencyFormat]
  );

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      if (!editingItems || !savedCategoriesData || !isSortable(event.operation.source))
        return;

      const savedCategoryIds = savedCategoriesData.map((c) => c.id);
      const [categoryId] = savedCategoryIds.splice(
        event.operation.source.initialIndex,
        1
      );
      savedCategoryIds.splice(event.operation.source.index, 0, categoryId);

      setCategories(savedCategoryIds);
    },
    [editingItems, savedCategoriesData, setCategories]
  );

  if (!selectedBudgetData || !savedCategoriesData || savedCategoriesData.length === 0)
    return null;

  const { id: budgetId, currencyFormat } = selectedBudgetData;

  return (
    <SavedDragProvider onDragEnd={onDragEnd}>
      <ul aria-label="Pinned categories" className="list mb-lg">
        {savedCategoriesData.map((category, categoryIdx) => {
          // The corresponding credit card account, if this is a CCP category
          const ccAccount =
            category.category_group_name === "Credit Card Payments" && accountsData
              ? findCCAccount(accountsData, category.name)
              : undefined;

          return !editingItems ? (
            <li key={category.id}>
              <CategoryView
                categoryData={category}
                currencyFormat={currencyFormat}
                alerts={currentAlerts?.[budgetId]?.cats[category.id]}
                settings={settings}
                addedTransaction={addedTransaction}
                moved={movedTransaction}
                actionElementsRight={
                  <CategoryToolbar
                    onAddTx={() => onAddTx(category.id)}
                    onOpenDetail={() => onOpenDetail(category.id)}
                    onAddCcPayment={
                      !ccAccount ? undefined : () => onAddCcPayment(category, ccAccount)
                    }
                  />
                }
              />
            </li>
          ) : (
            <SavedDraggableItem
              key={category.id}
              id={category.id}
              index={categoryIdx}
              label={category.name}>
              {(handleRef) => (
                <CategoryView
                  categoryData={category}
                  currencyFormat={currencyFormat}
                  alerts={currentAlerts?.[budgetId]?.cats[category.id]}
                  settings={settings}
                  addedTransaction={addedTransaction}
                  moved={movedTransaction}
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
                        onClick={() => toggleCategory(category.id)}
                        icon={<PinnedItemIcon />}
                      />
                    </div>
                  }
                  actionElementsRight={
                    <CategoryToolbar
                      onAddTx={() => onAddTx(category.id)}
                      onOpenDetail={() => onOpenDetail(category.id)}
                      onAddCcPayment={
                        !ccAccount ? undefined : () => onAddCcPayment(category, ccAccount)
                      }
                    />
                  }
                />
              )}
            </SavedDraggableItem>
          );
        })}
      </ul>
    </SavedDragProvider>
  );
}

function CategoryToolbar({
  onAddTx,
  onOpenDetail,
  onAddCcPayment,
}: {
  onAddTx: () => void;
  onOpenDetail: () => void;
  onAddCcPayment?: () => void;
}) {
  return onAddCcPayment ? (
    <IconButton
      rounded
      accent
      icon={<AddCCPaymentIcon />}
      label="Add credit card payment"
      onClick={onAddCcPayment}
    />
  ) : (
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
