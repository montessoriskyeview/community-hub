import { useLocation, useNavigate } from 'react-router-dom';
import { createSiteTools } from './siteTools';
import { isPrivatePage } from './publicPages';
import { useWebMcpTools } from './useWebMcpTools';

/**
 * Registers the public read tools for the page currently on screen.
 * Password gates and teach admin pages register nothing.
 */
const WebMcpSiteTools = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const tools = isPrivatePage(location.pathname)
    ? []
    : createSiteTools({
        pathname: location.pathname,
        hash: location.hash,
        navigate,
      });

  useWebMcpTools(tools);
  return null;
};

export default WebMcpSiteTools;
