import { Box, Container } from '@mui/material';

export const CanvasView = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <Box
      component="div"
      sx={{
        position: 'relative',
        minHeight: '100vh',
        overflow: 'visible',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text)',
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          position: 'relative',
          zIndex: 1,
          pt: 0,
          px: { xs: 0, md: 5 },
          pb: { xs: 16, md: 8 },
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          '& > *': {
            maxWidth: '800px',
            mx: 'auto',
            width: '100%',
            textAlign: 'center',
          },
          '& img': {
            maxWidth: '100%',
            height: 'auto',
          },
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-3xl)',
            width: '100%',
          }}
        >
          {children}
        </div>
      </Container>
    </Box>
  );
};
