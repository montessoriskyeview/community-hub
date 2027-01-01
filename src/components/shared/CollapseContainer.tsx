import { Box, Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useState, useRef } from 'react';
import { ContentContainer } from './ContentContainer';
import { Typography } from './Typography';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

interface CollapseContainerProps {
  title: string;
  content: string | JSX.Element;
  variant?: 'default' | 'primary' | 'secondary';
  spacing?: 'sm' | 'md' | 'lg';
  defaultExpanded?: boolean;
  testId?: string;
}

const StyledBox = styled(Box)`
  width: 100%;
`;

const StyledButton = styled(Button)`
  width: 100%;
  justify-content: flex-start;
  align-items: center;
  gap: var(--spacing-xs);
  text-transform: none;
  text-align: left;
  padding: var(--spacing-xl) var(--spacing-lg);
  border-radius: var(--radius-md);
  transition: all 0.3s ease;
  background-color: var(--color-background);
  border: 2px solid var(--color-text);
  color: var(--color-text);
  margin-bottom: var(--spacing-md);
  font-family: var(--font-primary);

  &:hover {
    background-color: var(--color-background);
    border-color: var(--color-text);
    text-decoration: underline;
    box-shadow: none;
  }

  &:focus {
    outline: 3px solid var(--color-text);
    outline-offset: 2px;
  }

  @media (max-width: 768px) {
    padding: var(--spacing-xl) var(--spacing-md);
  }
`;

const collapseIconSx = {
  color: 'var(--color-text)',
  fontSize: '1rem',
  width: '1rem',
  height: '1rem',
  flexShrink: 0,
} as const;

const StyledContent = styled(Box, {
  shouldForwardProp: prop => prop !== 'isExpanded',
})<{ isExpanded: boolean }>`
  max-height: ${props => (props.isExpanded ? 'none' : '0')};
  overflow: ${props => (props.isExpanded ? 'visible' : 'hidden')};
  transition: max-height 0.3s ease-in-out, opacity 0.3s ease-in-out;
  opacity: ${props => (props.isExpanded ? 1 : 0)};
  padding-top: ${props => (props.isExpanded ? 'var(--spacing-xl)' : '0')};
  padding-left: var(--spacing-lg);
  padding-right: var(--spacing-lg);
  padding-bottom: ${props => (props.isExpanded ? 'var(--spacing-lg)' : '0')};

  @media (max-width: 768px) {
    padding-left: var(--spacing-md);
    padding-right: var(--spacing-md);
  }
`;

export const CollapseContainer = ({
  title,
  content,
  variant = 'default',
  spacing = 'md',
  defaultExpanded = false,
  testId,
}: CollapseContainerProps) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [uniqueId] = useState(() =>
    testId
      ? `collapse-${testId}`
      : `collapse-${Math.random().toString(36).substr(2, 9)}`
  );
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggle();
    }
  };

  return (
    <ContentContainer
      variant="card"
      spacing={spacing}
      sx={{
        '@media (max-width: 768px)': {
          marginLeft: 'var(--spacing-md)',
          marginRight: 'var(--spacing-md)',
          paddingLeft: 'var(--spacing-md)',
          paddingRight: 'var(--spacing-md)',
        },
      }}
    >
      <StyledBox component="div">
        <StyledButton
          ref={buttonRef}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          aria-expanded={isExpanded}
          aria-controls={uniqueId}
          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${title}`}
          data-testid={testId}
        >
          {isExpanded ? (
            <ExpandLessIcon sx={collapseIconSx} aria-hidden="true" />
          ) : (
            <ExpandMoreIcon sx={collapseIconSx} aria-hidden="true" />
          )}
          <Typography
            variant="h4"
            color="text"
            sx={{
              flex: '1 1 auto',
              minWidth: 0,
              fontSize: 'var(--text-lg)',
              fontWeight: 700,
              fontFamily: 'var(--font-primary)',
              color: 'var(--color-text)',
              margin: 0,
              lineHeight: 'var(--leading-tight)',
              textWrap: 'balance',
            }}
          >
            {title}
          </Typography>
        </StyledButton>
      </StyledBox>
      <StyledContent
        id={uniqueId}
        isExpanded={isExpanded}
        role="region"
        aria-labelledby={`${uniqueId}-button`}
      >
        {typeof content === 'string' ? (
          <Typography
            variant="body1"
            color="text"
            sx={{
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-loose)',
              color: 'var(--color-text)',
              margin: 0,
            }}
          >
            {content}
          </Typography>
        ) : (
          content
        )}
      </StyledContent>
    </ContentContainer>
  );
};
