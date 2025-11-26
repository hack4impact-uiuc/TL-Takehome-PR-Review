import {
  Button,
  Modal,
  NumberInput,
  Select,
  Table,
  TextInput,
  Textarea,
  createTheme,
} from "@mantine/core";
import { ButtonStyles } from "./components/button-styles/button.theme";
import { ModalStyles } from "./components/modal-styles/modal.theme";
import { InputStyles } from "./components/input-styles/input.theme";
import { TableStyles } from "./components/table-styles/table.theme";

export const theme = createTheme({
  colors: {
    customBlue: [
      "#5683D9", //heading underline, button colors
      "#EDF3FF", //bg-blue
      "#3265c7", //filled button hover
      "#f5f7fa", //outline button hover
      "#364051", //outline button color
      "#5683D9",
      "#5683D9",
      "#5683D9",
      "#5683D9",
      "#5683D9",
    ],
    customGray: [
      "#667085", //faculty table teacher names
      "#364051", //input labels
      "#d1d5dc", //input outlines
      "#5683D9",
      "#5683D9",
      "#5683D9",
      "#5683D9",
      "#5683D9",
      "#5683D9",
      "#5683D9",
    ],
  },
  fontFamily: "Inter",
  headings: {
    fontFamily: "Chivo",
    sizes: {
      h1: { fontSize: "48px" },
      h2: { fontSize: "32px" },
      h3: { fontSize: "24px" },
      h4: { fontSize: "14px" },
    },
  },
  components: {
    Modal: Modal.extend(ModalStyles),
    Table: Table.extend(TableStyles),
    Select: Select.extend(InputStyles),
    TextInput: TextInput.extend(InputStyles),
    NumberInput: NumberInput.extend(InputStyles),
    Textarea: Textarea.extend(InputStyles),
    Button: Button.extend(ButtonStyles),
  },
});
