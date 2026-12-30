import { createTheme } from '@mui/material/styles';
import { getPalette, type PaletteId } from './palettes';

const secondaryFont =
  '"Alegreya", "Palatino Linotype", Palatino, "Times New Roman", serif';
const primaryFont = '"Nunito", "Segoe UI", Tahoma, sans-serif';

export const createAppTheme = (paletteId: PaletteId) => {
  const palette = getPalette(paletteId);

  return createTheme({
    palette: {
      mode: 'light',
      text: {
        primary: palette.text,
        secondary: palette.text,
        disabled: palette.text,
      },
      primary: {
        main: palette.text,
        contrastText: palette.background,
      },
      secondary: {
        main: palette.text,
        contrastText: palette.background,
      },
      background: {
        default: palette.background,
        paper: palette.background,
      },
      success: {
        main: palette.text,
        contrastText: palette.background,
      },
      warning: {
        main: palette.text,
        contrastText: palette.background,
      },
      error: {
        main: palette.text,
        contrastText: palette.background,
      },
      divider: palette.decorative[0],
      action: {
        disabled: palette.text,
        disabledBackground: palette.background,
      },
    },
    typography: {
      fontFamily: secondaryFont,
      fontWeightRegular: 400,
      fontWeightMedium: 700,
      fontWeightBold: 700,
      h1: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: 'clamp(2rem, 4vw, 3rem)',
        lineHeight: 1.2,
        color: palette.text,
      },
      h2: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1.75rem',
        lineHeight: 1.2,
        color: palette.text,
      },
      h3: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1.375rem',
        lineHeight: 1.2,
        color: palette.text,
      },
      h4: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1.375rem',
        lineHeight: 1.2,
        color: palette.text,
      },
      h5: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1.375rem',
        lineHeight: 1.2,
        color: palette.text,
      },
      h6: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1.375rem',
        lineHeight: 1.2,
        color: palette.text,
      },
      subtitle1: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1.375rem',
        lineHeight: 1.2,
        color: palette.text,
      },
      subtitle2: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1rem',
        lineHeight: 1.5,
        color: palette.text,
      },
      body1: {
        fontFamily: secondaryFont,
        fontWeight: 400,
        fontSize: '1.125rem',
        lineHeight: 1.5,
        color: palette.text,
      },
      body2: {
        fontFamily: secondaryFont,
        fontWeight: 400,
        fontSize: '1.125rem',
        lineHeight: 1.5,
        color: palette.text,
      },
      button: {
        fontFamily: primaryFont,
        fontWeight: 700,
        fontSize: '1rem',
        lineHeight: 1.5,
        textTransform: 'none',
      },
      caption: {
        fontFamily: secondaryFont,
        fontWeight: 400,
        fontSize: '1rem',
        lineHeight: 1.5,
        color: palette.text,
      },
      overline: {
        fontFamily: secondaryFont,
        fontWeight: 700,
        fontSize: '1rem',
        lineHeight: 1.5,
        color: palette.text,
      },
    },
    shape: {
      borderRadius: 4,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: palette.background,
            color: palette.text,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            textTransform: 'none',
            fontFamily: primaryFont,
            fontWeight: 700,
            minHeight: 44,
            padding: '16px 32px',
            '&:focus-visible': {
              outline: `3px solid ${palette.text}`,
              outlineOffset: 2,
            },
          },
          contained: {
            backgroundColor: palette.text,
            color: palette.background,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: palette.text,
              boxShadow: 'none',
              textDecoration: 'underline',
            },
          },
          outlined: {
            border: `2px solid ${palette.text}`,
            color: palette.text,
            backgroundColor: 'transparent',
            '&:hover': {
              border: `2px solid ${palette.text}`,
              backgroundColor: 'transparent',
              textDecoration: 'underline',
            },
          },
          text: {
            color: palette.text,
            '&:hover': {
              backgroundColor: 'transparent',
              textDecoration: 'underline',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            backgroundColor: palette.background,
            color: palette.text,
            backgroundImage: 'none',
          },
        },
      },
      MuiLink: {
        styleOverrides: {
          root: {
            color: palette.text,
            textDecoration: 'underline',
            '&:focus-visible': {
              outline: `3px solid ${palette.text}`,
              outlineOffset: 2,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontFamily: secondaryFont,
            fontWeight: 700,
            borderRadius: 4,
            color: palette.text,
            backgroundColor: palette.background,
            border: `1px solid ${palette.decorative[0]}`,
          },
          clickable: {
            fontFamily: primaryFont,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            fontFamily: primaryFont,
            textTransform: 'none',
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontFamily: primaryFont,
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            fontFamily: primaryFont,
          },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            fontFamily: primaryFont,
            fontSize: '1rem',
            color: palette.text,
            backgroundColor: '#FFFFFF',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            backgroundColor: '#FFFFFF',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: palette.text,
            },
          },
        },
      },
      MuiFilledInput: {
        styleOverrides: {
          root: {
            backgroundColor: '#FFFFFF',
            '&:hover': {
              backgroundColor: '#FFFFFF',
            },
            '&.Mui-focused': {
              backgroundColor: '#FFFFFF',
            },
          },
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          root: {
            fontFamily: primaryFont,
            color: palette.text,
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            color: palette.text,
            borderRadius: 4,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: '#FFFFFF',
            color: palette.text,
          },
        },
      },
    },
  });
};
