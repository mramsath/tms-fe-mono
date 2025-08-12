import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Divider } from '@mui/material';

const WialonCard = ({ data, title }) => {
  return (
    <Card style={{ margin: '6px', padding: '6px', width: '300px' }}>
      {title && (
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
      )}
      {/* <Divider style={{ marginBottom: "16px" }} /> */}
      <CardContent>
        <div>
          {Object.entries(data)
            .filter(([_, value]) => typeof value !== 'object' || value === null) // Ignore arrays and objects
            .map(([key, value], index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '2px',
                  width: '100%', // Take full width of the card
                  whiteSpace: 'nowrap', // Prevent breaking into multiple lines
                }}
              >
                <Typography
                  variant="body2"
                  color="textSecondary"
                  style={{
                    flex: 1,
                    // paddingRight: "px", // Add spacing between key and value
                    fontSize: '12px', // Reduced font size
                  }}
                >
                  {key}:
                </Typography>
                <Typography
                  variant="body1"
                  style={{
                    flex: 2,
                    fontSize: '12px', // Reduced font size
                  }}
                >
                  {value !== null ? value.toString() : 'N/A'}
                </Typography>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
};

WialonCard.propTypes = {
  data: PropTypes.object.isRequired,
  title: PropTypes.string,
};

export default WialonCard;
