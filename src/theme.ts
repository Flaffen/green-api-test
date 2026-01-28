import { createTheme, Button } from "@mantine/core";

export const theme = createTheme({
  components: {
    Button: Button.extend({
      defaultProps: {
        color: "#3b9803",
      },
    }),
  },
});
