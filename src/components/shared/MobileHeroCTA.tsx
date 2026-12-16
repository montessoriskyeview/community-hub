import { useState } from 'react';
import {
  Box,
  Button,
  Collapse,
  Container,
  IconButton,
  Stack,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { Link as RouterLink } from 'react-router-dom';

import { EnrollmentButtons } from './EnrollmentButtons';
import { EmailContact } from './EmailContact';
import { PhoneContact } from './PhoneContact';

export const MobileHeroCTA = () => {
  const [expanded, setExpanded] = useState(false);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <Box
      component="div"
      sx={{
        display: 'block', // Keep CTA available on both mobile and desktop
        position: 'fixed', // Changed from sticky to fixed
        bottom: -2,
        left: 0,
        right: 0,
        zIndex: 1400, // Higher than AppBar and most other components
        width: '100%',
        backgroundColor: 'var(--white)',
        borderRadius: { xs: 0, sm: 'var(--radius-lg) var(--radius-lg) 0 0' }, // No radius on very small screens
        boxShadow: '0 -4px 20px rgba(0,0,0,0.15)', // Shadow pointing upward
        border: '2px solid var(--primary-blue)',
        borderBottom: 'none', // Remove bottom border since it's at screen edge
        overflow: 'hidden',
        // Add safe area padding for devices with notches/home indicators
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* Collapsible Header */}
      <Box
        component="div"
        sx={{
          padding: { xs: 1.5, md: 0 },
          backgroundColor: 'var(--primary-blue)',
          color: 'var(--white)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          minHeight: 48, // Ensure touch target
          '&:hover': {
            backgroundColor: '#1D4ED8',
          },
        }}
        onClick={toggleExpanded}
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-label={
          expanded ? 'Collapse membership options' : 'Expand membership options'
        }
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleExpanded();
          }
        }}
      >
        <Box
          component="div"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <span
            style={{
              fontSize: 'var(--text-base)',
              fontWeight: 600,
            }}
          >
            📚 Ready to Join the Co-op?{' '}
          </span>
        </Box>
        <IconButton
          size="small"
          sx={{
            color: 'var(--white)',
            padding: 0.5,
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
            },
          }}
          aria-hidden="true"
        >
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>

      {/* Collapsible Content */}
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Container
          maxWidth="sm"
          sx={{
            textAlign: 'center',
            py: { xs: 2, md: 0 },
            px: { xs: 2, md: 0 },
          }}
        >
          <Box
            component="div"
            sx={{
              marginBottom: 'var(--spacing-lg)',
            }}
          >
            <p
              style={{
                fontSize: 'var(--text-base)',
                color: 'var(--text-secondary)',
                margin: '0 0 var(--spacing-lg) 0',
                lineHeight: 1.5,
              }}
            >
              Join our co-op community today
            </p>
          </Box>

          <EnrollmentButtons
            variant="primary"
            sx={{
              flexDirection: 'column',
              gap: 2,
              '& .MuiLink-root': {
                fontSize: 'var(--text-base)',
                fontWeight: 700,
                padding: 'var(--spacing-md) var(--spacing-lg)',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--primary-blue)',
                color: 'var(--white)',
                textDecoration: 'none',
                display: 'inline-block',
                transition: 'all 0.3s ease',
                boxShadow: 'var(--shadow-md)',
                minHeight: '44px',
                '&:hover': {
                  backgroundColor: '#1D4ED8',
                  transform: 'translateY(-2px)',
                  boxShadow: 'var(--shadow-lg)',
                  textDecoration: 'none',
                },
                '&:focus': {
                  outline: '3px solid var(--primary-blue)',
                  outlineOffset: '2px',
                },
              },
            }}
          />

          {/* Contact Buttons */}
          <Stack
            direction="row"
            spacing={2}
            useFlexGap
            flexWrap="wrap"
            justifyContent="center"
            sx={{ mt: 2 }}
          >
            <PhoneContact
              variant="button"
              sx={{
                minWidth: 0,
                px: 2,
                py: 1,
                fontSize: 'var(--text-base)',
                borderRadius: 'var(--radius-full)',
                textTransform: 'none',
                fontWeight: 600,
                lineHeight: 1.2,
                minHeight: 44, // Ensure touch target
              }}
            >
              📞 Call
            </PhoneContact>
            <EmailContact
              variant="button"
              sx={{
                minWidth: 0,
                px: 2,
                py: 1,
                fontSize: 'var(--text-base)',
                borderRadius: 'var(--radius-full)',
                textTransform: 'none',
                fontWeight: 600,
                lineHeight: 1.2,
                minHeight: 44, // Ensure touch target
              }}
            >
              ✉️ Email
            </EmailContact>
            <Button
              component={RouterLink}
              to="/family-business-partners"
              variant="outlined"
              sx={{
                minWidth: 0,
                px: 2,
                py: 1,
                fontSize: 'var(--text-base)',
                borderRadius: 'var(--radius-full)',
                textTransform: 'none',
                fontWeight: 600,
                lineHeight: 1.2,
                minHeight: 44,
              }}
            >
              Become a Sponsor
            </Button>
          </Stack>
        </Container>
      </Collapse>
    </Box>
  );
};
