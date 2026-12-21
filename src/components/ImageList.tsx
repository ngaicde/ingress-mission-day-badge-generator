import AddRounded from "@mui/icons-material/AddRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import ErrorOutlineRounded from "@mui/icons-material/ErrorOutlineRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { useT } from "../i18n";
import { combo, MOD, SHIFT } from "../lib/keys";
import { moveItem, removeItems, select, selectAll, useStore, type Item } from "../lib/store";
import { DISPLAY, MONO, SIZE, TOUCH } from "../theme";
import { BadgeCanvas } from "./BadgeCanvas";
import { labelSx } from "./Rule";
import { EyebrowPill, InsetCard } from "./Tray";

/** Compact (tablet/phone) tile: 64px badge plus 6px padding each side. Add tile matches it. */
const THUMB = 76;

/**
 * Image queue inside an Ingress tactical module frame.
 * Click selects, Cmd/Ctrl-click toggles, Shift-click selects a range, drag or Alt+↑/↓ reorders.
 */
export function ImageList({ onAdd, horizontal }: { onAdd: () => void; horizontal: boolean }) {
  const t = useT();
  const items = useStore((s) => s.items);
  const selected = useStore((s) => s.selected);
  const activeId = useStore((s) => s.activeId);
  const listRef = useRef<HTMLUListElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const pending = useRef<{ id: string; x: number; y: number; pointer: number; el: HTMLElement } | null>(null);
  const suppressClick = useRef(false);

  const allSelected = items.length > 0 && selected.length === items.length;
  const multi = selected.length > 1;

  const onPointerDown = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
    pending.current = { id, x: e.clientX, y: e.clientY, pointer: e.pointerId, el: e.currentTarget };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const p = pending.current;
    if (!p || e.pointerId !== p.pointer) return;
    if (!dragId) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 6) return;
      setDragId(p.id);
      p.el.setPointerCapture(e.pointerId);
    }
    e.preventDefault();
    const rows = Array.from(listRef.current!.querySelectorAll<HTMLElement>("[data-row-id]"));
    const from = rows.findIndex((el) => el.dataset.rowId === p.id);
    const pos = horizontal ? e.clientX : e.clientY;
    let to = from;
    rows.forEach((el, i) => {
      if (i === from) return;
      const r = el.getBoundingClientRect();
      const mid = horizontal ? r.left + r.width / 2 : r.top + r.height / 2;
      if (i < from && pos < mid) to = Math.min(to, i);
      if (i > from && pos > mid) to = Math.max(to, i);
    });
    if (to !== from) moveItem(from, to);
  };

  const endDrag = (e: React.PointerEvent) => {
    const p = pending.current;
    if (!p || e.pointerId !== p.pointer) return;
    if (dragId) {
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 0);
    }
    pending.current = null;
    setDragId(null);
  };

  const onRowClick = (e: React.MouseEvent, id: string) => {
    if (suppressClick.current) return;
    select(id, e.shiftKey ? "range" : e.metaKey || e.ctrlKey ? "toggle" : "single");
  };

  const onRowKey = (e: React.KeyboardEvent, index: number) => {
    if (!e.altKey) return;
    const back = e.key === "ArrowUp" || e.key === "ArrowLeft";
    const fwd = e.key === "ArrowDown" || e.key === "ArrowRight";
    if (!back && !fwd) return;
    e.preventDefault();
    e.stopPropagation();
    moveItem(index, Math.max(0, Math.min(items.length - 1, index + (back ? -1 : 1))));
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, gap: 1 }}>
      {/* Module header */}
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: 0.25, minHeight: 28, flex: "none" }}>
        <Typography
          sx={{
            flex: 1,
            fontFamily: DISPLAY,
            fontSize: 12.5,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--ing-ink)",
          }}
        >
          {multi ? t("images.selected", { n: selected.length }) : t("images.title")}
        </Typography>
        {items.length > 1 && (
          <Tooltip title={allSelected ? t("images.selectNone") : t("images.selectAllKey", { key: combo(MOD, "A") })}>
            <Checkbox
              size="small"
              checked={allSelected}
              indeterminate={multi && !allSelected}
              onChange={() => selectAll(!allSelected)}
              sx={{ p: 0.5 }}
              slotProps={{ input: { "aria-label": allSelected ? t("images.selectNone") : t("images.selectAll") } }}
            />
          </Tooltip>
        )}
        {multi ? (
          <Tooltip title={t("images.delete_other", { n: selected.length })}>
            <IconButton
              size="small"
              onClick={() => removeItems([...selected])}
              aria-label={t("images.deleteSelected")}
              sx={{ bgcolor: "var(--ing-well)", border: "1px solid var(--ing-border-strong)", width: 28, height: 28 }}
            >
              <DeleteOutlineRounded sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        ) : (
          <EyebrowPill tone={items.length > 0 ? "enl" : "res"} dot={items.length > 0}>
            {t("images.count_other", { n: items.length })}
          </EyebrowPill>
        )}
      </Stack>

      {/* Recessed queue well */}
      <InsetCard sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden", bgcolor: "var(--ing-well)" }}>
        <List
          ref={listRef}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          sx={{
            flex: 1,
            overflow: "auto",
            p: 1,
            display: "flex",
            flexDirection: horizontal ? "row" : "column",
            gap: 0.875,
          }}
        >
          {items.map((item, index) => (
            <Row
              key={item.id}
              item={item}
              index={index}
              active={item.id === activeId}
              selected={selected.includes(item.id)}
              showCheck={multi}
              dragging={dragId === item.id}
              compact={horizontal}
              onPointerDown={(e) => onPointerDown(e, item.id)}
              onClick={(e) => onRowClick(e, item.id)}
              onKeyDown={(e) => onRowKey(e, index)}
            />
          ))}
          <ListItem disablePadding sx={{ width: horizontal ? "auto" : "100%", flex: "none" }}>
            <Button
              fullWidth={!horizontal}
              variant="outlined"
              startIcon={horizontal ? undefined : <AddRounded sx={{ fontSize: "17px !important" }} />}
              onClick={onAdd}
              aria-label={t("app.addImages")}
              sx={{
                border: "1px dashed var(--ing-border-strong) !important",
                bgcolor: "transparent",
                color: "var(--ing-ink-75)",
                "&:hover": { bgcolor: "var(--ing-hover)", borderColor: "var(--ing-res) !important", color: "var(--ing-ink)" },
                ...(horizontal ? { width: THUMB, height: THUMB, minWidth: 0, p: 0, borderRadius: "4px" } : { minHeight: 38, borderRadius: "4px", fontSize: 12 }),
              }}
            >
              {horizontal ? <AddRounded /> : t("app.addImages")}
            </Button>
          </ListItem>
        </List>
        {items.length > 1 && !horizontal && (
          <Typography
            sx={{
              ...labelSx,
              fontSize: 11,
              fontWeight: 400,
              px: 1.25,
              py: 0.875,
              borderTop: "1px solid var(--ing-border)",
              color: "var(--ing-ink-55)",
            }}
          >
            {t("images.reorderHint", { mod: MOD, shift: SHIFT })}
          </Typography>
        )}
      </InsetCard>
    </Box>
  );
}

const ext = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "IMG");

function Row(p: {
  item: Item;
  index: number;
  active: boolean;
  selected: boolean;
  showCheck: boolean;
  dragging: boolean;
  compact: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onClick: (e: React.MouseEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}) {
  const { item } = p;
  const t = useT();
  const size = p.compact ? 64 : 48;
  const thumb =
    item.status === "ready" ? (
      <BadgeCanvas item={item} size={size} radius={4} label={t("images.badgeFor", { name: item.name })} />
    ) : (
      <Box sx={{ width: size, height: size, borderRadius: "4px", display: "grid", placeItems: "center", bgcolor: "var(--ing-panel)" }}>
        {item.status === "loading" ? <CircularProgress size={16} sx={{ color: "var(--ing-res)" }} /> : <ErrorOutlineRounded color="error" fontSize="small" />}
      </Box>
    );
  const number = String(p.index + 1).padStart(2, "0");

  return (
    <ListItem
      data-row-id={item.id}
      disablePadding
      onPointerDown={p.onPointerDown}
      sx={{
        flex: "none",
        width: p.compact ? "auto" : "100%",
        position: "relative",
        borderRadius: "4px",
        touchAction: "none",
        transition: "transform .16s ease, box-shadow .16s ease",
        ...(p.dragging && { transform: "scale(1.02)", boxShadow: "0 12px 28px rgba(0,0,0,.35)", zIndex: 2 }),
        "&:hover .row-delete": { opacity: 1 },
      }}
    >
      <ListItemButton
        selected={p.selected}
        onClick={p.onClick}
        onKeyDown={p.onKeyDown}
        aria-current={p.active}
        title={item.error ?? t("images.dragToReorder", { name: item.name })}
        sx={{
          gap: p.compact ? 0 : 1,
          p: p.compact ? 0.75 : "8px 34px 8px 9px",
          borderRadius: "4px",
          bgcolor: p.active ? "var(--ing-res-soft)" : "var(--ing-panel-elevated)",
          border: p.active ? "1px solid var(--ing-res)" : "1px solid var(--ing-border)",
          cursor: p.dragging ? "grabbing" : "grab",
          flexDirection: p.compact ? "column" : "row",
          transition: "background-color .16s ease, border-color .16s ease",
          "&:hover": { bgcolor: p.active ? "var(--ing-res-soft)" : "var(--ing-hover)", borderColor: p.active ? "var(--ing-res)" : "var(--ing-border-strong)" },
          "&.Mui-selected, &.Mui-selected:hover": {
            bgcolor: "var(--ing-res-soft)",
            borderColor: p.active ? "var(--ing-res)" : "var(--ing-border-strong)",
          },
        }}
      >
        {!p.compact && (
          <>
            <Box sx={{ flex: "none", width: 32, textAlign: "center" }}>
              <Typography
                sx={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 13.5,
                  lineHeight: 1.2,
                  color: p.active ? "var(--ing-res)" : "var(--ing-ink)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {number}
              </Typography>
              <Typography sx={{ fontFamily: MONO, fontSize: 10, color: "var(--ing-ink-55)", mt: 0.25 }}>{ext(item.name)}</Typography>
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: MONO,
                  fontWeight: 600,
                  fontSize: 12.5,
                  lineHeight: 1.3,
                  color: "var(--ing-ink)",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  overflowWrap: "anywhere",
                }}
              >
                {item.name.replace(/\.[^.]+$/, "").replace(/([-_.])/g, "$1\u200B")}
              </Typography>
              <Typography
                noWrap
                sx={{
                  fontFamily: MONO,
                  fontSize: 10.5,
                  mt: 0.25,
                  color: item.status === "error" ? "error.main" : "var(--ing-ink-55)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {item.status === "ready" ? `${item.width}×${item.height}` : item.status === "error" ? item.error : t("images.decoding")}
              </Typography>
            </Box>
          </>
        )}
        <Box sx={{ position: "relative", flex: "none", lineHeight: 0 }}>
          {thumb}
          {(p.showCheck || p.compact) && (
            <Checkbox
              size="small"
              checked={p.selected}
              data-no-drag
              icon={<Box sx={{ width: 17, height: 17, borderRadius: "3px", border: "1.5px solid #EEF0E3", bgcolor: "rgba(15,15,15,.55)" }} />}
              checkedIcon={
                <Box sx={{ width: 17, height: 17, borderRadius: "3px", bgcolor: "var(--ing-res)", display: "grid", placeItems: "center" }}>
                  <CheckRounded sx={{ fontSize: 13, color: "#fff" }} />
                </Box>
              }
              onClick={(e) => {
                e.stopPropagation();
                select(item.id, "toggle");
              }}
              slotProps={{ input: { "aria-label": t("images.selectOne", { name: item.name }) } }}
              sx={{ position: "absolute", top: 4, right: 4, p: 0.25, [TOUCH]: { top: -5, right: -5, p: "9px" } }}
            />
          )}
          {p.compact && (
            <Box
              sx={{
                position: "absolute",
                bottom: 4,
                left: 4,
                px: 0.6,
                borderRadius: "2px",
                fontFamily: MONO,
                fontSize: 10,
                fontWeight: 700,
                lineHeight: "16px",
                bgcolor: "rgba(15,15,15,.84)",
                color: "#EEF0E3",
                border: "1px solid rgba(238,240,227,.3)",
              }}
            >
              {number}
            </Box>
          )}
        </Box>
      </ListItemButton>
      {!p.compact && (
        <IconButton
          className="row-delete"
          size="small"
          aria-label={t("images.remove", { name: item.name })}
          onClick={() => removeItems([item.id])}
          data-no-drag
          sx={{
            position: "absolute",
            top: "50%",
            right: 6,
            transform: "translateY(-50%)",
            width: 24,
            height: 24,
            [TOUCH]: { width: SIZE.touch, height: SIZE.touch },
            borderRadius: "3px",
            color: "var(--ing-ink-55)",
            opacity: { xs: 1, md: p.active ? 0.85 : 0.45 },
            transition: "opacity .15s, background-color .15s, color .15s",
            "&:hover, &:focus-visible": { opacity: 1, bgcolor: "error.main", color: "#fff" },
          }}
        >
          <CloseRounded sx={{ fontSize: 14 }} />
        </IconButton>
      )}
    </ListItem>
  );
}
