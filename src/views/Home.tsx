import { Link as RouterLink } from 'react-router-dom';
import { Link as MuiLink } from '@mui/material';
import { InfoText } from '../components/shared/InfoText';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { Typography } from '../components/shared/Typography';
import { Box } from '../components/shared/Box';
import { nonDiscriminationPolicy } from '../config/nonDiscriminationPolicy';
import SponsorDirectory from '../components/family-business-partners/SponsorDirectory';
import { hasSponsors } from '../data/sponsors';

export const Home = () => {
  const showSponsors = hasSponsors();

  return (
    <CanvasView>
      {/* Main H1 - Primary keyword focus */}
      <InfoText
        title="Skye View Community Hub"
        subTitle="Homeschool Co-op · Farm Animal Time · Community Giveaway"
        subTitleVariant="h2"
        text={
          <>
            <Typography
              variant="body1"
              component="p"
              color="white"
              sx={{
                fontSize: 'var(--text-lg)',
                lineHeight: 'var(--leading-loose)',
                marginBottom: 0,
              }}
            >
              A homeschool cooperative is a community of families who come
              together to educate, support, and grow — together.
            </Typography>
            <Typography
              variant="body1"
              component="p"
              color="white"
              sx={{
                fontSize: 'var(--text-lg)',
                lineHeight: 'var(--leading-loose)',
                marginBottom: 0,
              }}
            >
              In a co-op, families:
            </Typography>
            <ul
              style={{
                margin: 0,
                paddingLeft: '1.5rem',
                color: 'white',
                textAlign: 'left',
                alignSelf: 'center',
                width: '100%',
                maxWidth: '36rem',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {[
                'Share the joy and responsibility of learning',
                'Build meaningful relationships and community',
                'Pool talent, time, and resources together',
              ].map(item => (
                <Typography
                  key={item}
                  component="li"
                  variant="body1"
                  color="white"
                  sx={{
                    fontSize: 'var(--text-lg)',
                    lineHeight: 'var(--leading-loose)',
                    marginBottom: 'var(--spacing-sm)',
                  }}
                >
                  {item}
                </Typography>
              ))}
            </ul>
            <Typography
              variant="body1"
              component="p"
              color="white"
              sx={{
                fontSize: 'var(--text-lg)',
                lineHeight: 'var(--leading-loose)',
                marginBottom: 0,
              }}
            >
              More than a learning space, it&apos;s a supportive community
              where families lean on one another, kids thrive, and education
              is a shared journey. Contribution is required.
            </Typography>
            <Typography
              variant="body1"
              component="p"
              color="white"
              sx={{
                fontSize: 'var(--text-lg)',
                lineHeight: 'var(--leading-loose)',
                marginBottom: 0,
              }}
            >
              Skye View is that community in Las Vegas. Our first program is a
              homeschool parent cooperative for Pre-K through 5th grade,
              alongside Farm Animal Time drop-in visits and a resident
              giveaway swap.
            </Typography>
          </>
        }
        titleVariant="h1"
        spacing="lg"
        containerVariant="hero"
      />

      {/* H2 Section - Hub programs */}
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'center',
          background: 'var(--white)',
          border: '3px solid var(--primary-green)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography
          variant="h2"
          component="h2"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-lg)',
            fontWeight: 700,
            fontSize: { xs: 'var(--text-2xl)', md: 'var(--text-3xl)' },
          }}
        >
          Explore Hub Programs
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-lg)',
            lineHeight: 'var(--leading-relaxed)',
            marginBottom: 'var(--spacing-xl)',
          }}
        >
          Beyond the homeschool co-op, visit Farm Animal Time drop-in hours or
          the Community Giveaway for Las Vegas residents.
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            justifyContent: 'center',
          }}
        >
          <MuiLink
            component={RouterLink}
            to="/schedule"
            sx={{
              color: 'var(--primary-blue)',
              fontWeight: 700,
              fontSize: 'var(--text-lg)',
              textDecoration: 'underline',
              minHeight: 44,
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Co-op Programs
          </MuiLink>
          <MuiLink
            component={RouterLink}
            to="/farm-animal-time"
            sx={{
              color: 'var(--primary-blue)',
              fontWeight: 700,
              fontSize: 'var(--text-lg)',
              textDecoration: 'underline',
              minHeight: 44,
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Farm Animal Time
          </MuiLink>
          <MuiLink
            component={RouterLink}
            to="/giveaway"
            sx={{
              color: 'var(--primary-blue)',
              fontWeight: 700,
              fontSize: 'var(--text-lg)',
              textDecoration: 'underline',
              minHeight: 44,
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Community Giveaway
          </MuiLink>
        </Box>
      </ContentContainer>

      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'center',
          background: 'var(--white)',
          border: '3px solid var(--secondary-purple)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {showSponsors && (
          <SponsorDirectory
            showDetails={false}
            includeEmptyTiers={false}
            headingIdPrefix="home-partner"
          />
        )}
        <Typography
          variant="h2"
          component="h2"
          sx={{
            color: 'var(--text-dark)',
            marginTop: showSponsors ? 'var(--spacing-2xl)' : 0,
            marginBottom: 'var(--spacing-lg)',
            fontWeight: 700,
            fontSize: { xs: 'var(--text-2xl)', md: 'var(--text-3xl)' },
          }}
        >
          Montessori Family Business Partners
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-lg)',
            lineHeight: 'var(--leading-relaxed)',
            marginBottom: 'var(--spacing-lg)',
          }}
        >
          We are proud to recognize family-owned businesses within our
          Montessori community, along with community partners who support our
          cooperative.
        </Typography>
        <MuiLink
          component={RouterLink}
          to="/family-business-partners"
          sx={{
            color: 'var(--primary-blue)',
            fontWeight: 700,
            fontSize: 'var(--text-lg)',
            textDecoration: 'underline',
            minHeight: 44,
            display: 'inline-flex',
            alignItems: 'center',
            marginBottom: 'var(--spacing-xl)',
          }}
        >
          Learn about Family Business Partners
        </MuiLink>
        <SponsorDirectory
          showDetails={false}
          includePopulatedTiers={!showSponsors}
          headingIdPrefix={showSponsors ? 'home-partner-cta' : 'home-partner'}
        />
      </ContentContainer>

      <ContentContainer
        component="section"
        aria-labelledby="home-nondiscrimination-notice-title"
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'left',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-blue)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography
          id="home-nondiscrimination-notice-title"
          variant="h2"
          component="h2"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-lg)',
            fontWeight: 700,
            fontSize: { xs: 'var(--text-2xl)', md: 'var(--text-3xl)' },
          }}
        >
          {nonDiscriminationPolicy.noticeTitle}
        </Typography>
        {nonDiscriminationPolicy.fullStatement.map(statement => (
          <Typography
            key={statement}
            variant="body1"
            sx={{
              color: 'var(--text-dark)',
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-loose)',
              marginBottom: 'var(--spacing-md)',
            }}
          >
            {statement}
          </Typography>
        ))}
      </ContentContainer>
    </CanvasView>
  );
};
