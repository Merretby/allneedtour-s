import { useMemo, useState } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCustomerHistory } from "@/lib/api/hooks";
import type { Order, User } from "@/lib/api/types";
import {
  formatDate,
  formatPrice,
  orderStatusLabel,
  resolveImageUrl,
  toNumber,
  whatsappNumber,
} from "@/lib/format";
import { orderStatusClass } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

interface BoughtProduct {
  id: string;
  name: string;
  image: string | null | undefined;
  quantity: number;
  spent: number;
  orders: number;
  lastDate: string;
}

function summarise(orders: Order[]): BoughtProduct[] {
  const byProduct = new Map<string, BoughtProduct>();
  for (const order of orders) {
    if (order.status === "cancelled") continue;
    for (const item of order.items ?? []) {
      const id = item.product_id;
      const entry = byProduct.get(id) ?? {
        id,
        name: item.product?.name ?? "Produit supprimé",
        image: item.product?.image_url,
        quantity: 0,
        spent: 0,
        orders: 0,
        lastDate: order.created_at,
      };
      entry.quantity += item.quantity;
      entry.spent += toNumber(item.price) * item.quantity;
      entry.orders += 1;
      if (order.created_at > entry.lastDate) entry.lastDate = order.created_at;
      byProduct.set(id, entry);
    }
  }
  return [...byProduct.values()].sort((a, b) => b.lastDate.localeCompare(a.lastDate));
}

interface Props {
  client: User | null;
  onClose: () => void;
}

const ClientHistorySheet = ({ client, onClose }: Props) => {
  const [view, setView] = useState<"products" | "orders">("products");
  const history = useCustomerHistory(client?.id ?? null);
  const orders = useMemo(() => history.data ?? [], [history.data]);
  const products = useMemo(() => summarise(orders), [orders]);
  const spent = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + toNumber(order.total), 0);

  return (
    <Sheet open={!!client} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
        {client && (
          <>
            <SheetHeader className="text-left">
              <SheetTitle>{client.name || client.email}</SheetTitle>
              <SheetDescription>
                Client depuis le {client.created_at ? formatDate(client.created_at) : "—"}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-4 space-y-2 rounded-lg border bg-muted/30 p-3 text-sm">
              <a
                href={`mailto:${client.email}`}
                className="flex items-center gap-2 hover:text-primary"
              >
                <Mail className="h-4 w-4" /> {client.email}
              </a>
              {client.phone ? (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${client.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2 font-medium hover:text-primary"
                  >
                    <Phone className="h-4 w-4" /> {client.phone}
                  </a>
                  <Button asChild size="sm" variant="outline" className="h-7">
                    <a
                      href={`https://wa.me/${whatsappNumber(client.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="mr-1 h-3.5 w-3.5" /> WhatsApp
                    </a>
                  </Button>
                </div>
              ) : (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" /> Pas de numéro enregistré
                </p>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border p-2">
                <p className="text-lg font-bold">{history.isLoading ? "—" : orders.length}</p>
                <p className="text-xs text-muted-foreground">Commandes</p>
              </div>
              <div className="rounded-lg border p-2">
                <p className="text-lg font-bold">{history.isLoading ? "—" : products.length}</p>
                <p className="text-xs text-muted-foreground">Produits différents</p>
              </div>
              <div className="rounded-lg border p-2">
                <p className="text-lg font-bold">{history.isLoading ? "—" : formatPrice(spent)}</p>
                <p className="text-xs text-muted-foreground">Total dépensé</p>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              {(
                [
                  ["products", "Produits achetés"],
                  ["orders", "Commandes"],
                ] as const
              ).map(([value, label]) => (
                <Button
                  key={value}
                  size="sm"
                  variant={view === value ? "default" : "outline"}
                  onClick={() => setView(value)}
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="mt-4">
              {history.isLoading ? (
                <p className="text-sm text-muted-foreground">Chargement de l'historique…</p>
              ) : history.isError ? (
                <p className="text-sm text-destructive">Impossible de charger l'historique.</p>
              ) : orders.length === 0 ? (
                <p className="text-sm text-muted-foreground">Ce client n'a encore rien commandé.</p>
              ) : view === "products" ? (
                products.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Toutes les commandes de ce client ont été annulées.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {products.map((product) => (
                      <li key={product.id} className="flex items-center gap-3 py-3">
                        <img
                          src={resolveImageUrl(product.image, 200)}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-md border bg-white object-contain"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-snug">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {product.quantity} acheté{product.quantity > 1 ? "s" : ""} ·{" "}
                            {product.orders} commande{product.orders > 1 ? "s" : ""} · dernier achat le{" "}
                            {formatDate(product.lastDate)}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold">{formatPrice(product.spent)}</p>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div key={order.id} className="rounded-lg border p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold">
                            Commande #{order.id.slice(0, 8).toUpperCase()}
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                        </div>
                        <div className="text-right">
                          <Badge className={cn("mb-1", orderStatusClass(order.status))}>
                            {orderStatusLabel(order.status)}
                          </Badge>
                          <p className="text-sm font-bold">{formatPrice(order.total)}</p>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {(order.items ?? []).map((item) => (
                          <li key={item.id} className="flex items-center gap-2 text-sm">
                            <img
                              src={resolveImageUrl(item.product?.image_url, 200)}
                              alt=""
                              className="h-9 w-9 shrink-0 rounded border bg-white object-contain"
                            />
                            <span className="min-w-0 flex-1 truncate">
                              {item.product?.name ?? "Produit supprimé"}
                            </span>
                            <span className="shrink-0 text-muted-foreground">
                              {item.quantity} × {formatPrice(item.price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default ClientHistorySheet;
