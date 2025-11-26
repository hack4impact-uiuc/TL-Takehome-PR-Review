import { ButtonProps, MantineTheme } from "@mantine/core";

export const ButtonStyles = {
  classNames: {
    label: "label",
    root: "root",
  },
  styles: {
    label: {
      fontFamily: "Inter",
      fontSize: "14px",
    },
    root: {
      borderRadius: "8px",
    },
  },
  vars: (_theme: MantineTheme, props: ButtonProps) => {
    if (props.variant === "outline") {
      return {
        root: {
          "--button-bd": `1.5px solid ${_theme.colors.customBlue[4]}`,
          "--button-color": _theme.colors.customBlue[4],
          "--button-hover-color": _theme.colors.customBlue[4],
          "--button-hover": _theme.colors.customBlue[3],
        },
      };
    }
    if (props.variant === "filled") {
      return {
        root: {
          "--button-bg": _theme.colors.customBlue[0],
          "--button-hover-color": "white",
          "--button-hover": _theme.colors.customBlue[2],
          "--button-color": "white",
        },
      };
    }
    return { root: {} };
  },
};
