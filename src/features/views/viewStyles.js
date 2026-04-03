export const mkIS = (th) => ({
  background: th.inputBg,
  border: `1px solid ${th.inputBorder}`,
  borderRadius: 7,
  padding: "7px 10px",
  color: th.inputColor,
  fontSize: 13,
  width: "100%",
  transition: "border-color .15s",
});

export const mkSS = (th) => ({
  ...mkIS(th),
  cursor: "pointer",
  appearance: "none",
  WebkitAppearance: "none",
});
