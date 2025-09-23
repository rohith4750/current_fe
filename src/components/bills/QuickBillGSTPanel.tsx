import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  FormControlLabel,
  Switch,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Box
} from '@mui/material';
import { 
  QuickBillEnhanced, 
  GSTConfigurationEnhanced,
  BillGSTData 
} from '../../types';

interface QuickBillGSTPanelProps {
  billData: QuickBillEnhanced;
  onGSTUpdate: (gstData: Partial<BillGSTData>) => void;
  businessState: string;
  businessGstNumber: string;
  showAdvanced?: boolean;
}

const QuickBillGSTPanel: React.FC<QuickBillGSTPanelProps> = ({
  billData,
  onGSTUpdate,
  businessState,
  businessGstNumber,
  showAdvanced = false
}) => {
  const { gstData } = billData;

  const handleGSTToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    onGSTUpdate({
      isGstInvoice: event.target.checked
    });
  };

  const handleReverseChargeToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    onGSTUpdate({
      isReverseCharge: event.target.checked
    });
  };

  const handleEcommerceOperatorToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    onGSTUpdate({
      ecommerceOperator: event.target.checked
    });
  };

  const handleFieldChange = (field: keyof BillGSTData, value: any) => {
    onGSTUpdate({
      [field]: value
    });
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          GST Configuration
        </Typography>
        
        <Grid container spacing={3}>
          {/* Basic GST Settings */}
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={gstData?.isGstInvoice || false}
                  onChange={handleGSTToggle}
                />
              }
              label="GST Invoice"
            />
          </Grid>

          {gstData?.isGstInvoice && (
            <>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Business GSTIN"
                  value={gstData?.businessGstin || businessGstNumber}
                  onChange={(e) => handleFieldChange('businessGstin', e.target.value)}
                  disabled
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Customer GSTIN"
                  value={gstData?.customerGstin || ''}
                  onChange={(e) => handleFieldChange('customerGstin', e.target.value)}
                  placeholder="Optional"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Business State</InputLabel>
                  <Select
                    value={gstData?.businessState || businessState}
                    onChange={(e) => handleFieldChange('businessState', e.target.value)}
                    disabled
                  >
                    <MenuItem value={businessState}>{businessState}</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Customer State</InputLabel>
                  <Select
                    value={gstData?.customerState || ''}
                    onChange={(e) => handleFieldChange('customerState', e.target.value)}
                  >
                    <MenuItem value="27">Maharashtra</MenuItem>
                    <MenuItem value="07">Delhi</MenuItem>
                    <MenuItem value="33">Tamil Nadu</MenuItem>
                    <MenuItem value="09">Gujarat</MenuItem>
                    <MenuItem value="29">Karnataka</MenuItem>
                    <MenuItem value="32">Kerala</MenuItem>
                    <MenuItem value="06">Haryana</MenuItem>
                    <MenuItem value="10">Himachal Pradesh</MenuItem>
                    <MenuItem value="01">Jammu and Kashmir</MenuItem>
                    <MenuItem value="02">Himachal Pradesh</MenuItem>
                    <MenuItem value="03">Punjab</MenuItem>
                    <MenuItem value="04">Chandigarh</MenuItem>
                    <MenuItem value="05">Uttarakhand</MenuItem>
                    <MenuItem value="08">Rajasthan</MenuItem>
                    <MenuItem value="11">Tripura</MenuItem>
                    <MenuItem value="12">Manipur</MenuItem>
                    <MenuItem value="13">Mizoram</MenuItem>
                    <MenuItem value="14">Arunachal Pradesh</MenuItem>
                    <MenuItem value="15">Nagaland</MenuItem>
                    <MenuItem value="16">Meghalaya</MenuItem>
                    <MenuItem value="17">Assam</MenuItem>
                    <MenuItem value="18">West Bengal</MenuItem>
                    <MenuItem value="19">Jharkhand</MenuItem>
                    <MenuItem value="20">Odisha</MenuItem>
                    <MenuItem value="21">Chhattisgarh</MenuItem>
                    <MenuItem value="22">Madhya Pradesh</MenuItem>
                    <MenuItem value="23">Goa</MenuItem>
                    <MenuItem value="24">Daman and Diu</MenuItem>
                    <MenuItem value="25">Dadra and Nagar Haveli</MenuItem>
                    <MenuItem value="26">Maharashtra</MenuItem>
                    <MenuItem value="28">Andhra Pradesh</MenuItem>
                    <MenuItem value="30">Telangana</MenuItem>
                    <MenuItem value="31">Puducherry</MenuItem>
                    <MenuItem value="34">Lakshadweep</MenuItem>
                    <MenuItem value="35">Andaman and Nicobar Islands</MenuItem>
                    <MenuItem value="36">Ladakh</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Place of Supply</InputLabel>
                  <Select
                    value={gstData?.placeOfSupply || ''}
                    onChange={(e) => handleFieldChange('placeOfSupply', e.target.value)}
                  >
                    <MenuItem value="27">Maharashtra</MenuItem>
                    <MenuItem value="07">Delhi</MenuItem>
                    <MenuItem value="33">Tamil Nadu</MenuItem>
                    <MenuItem value="09">Gujarat</MenuItem>
                    <MenuItem value="29">Karnataka</MenuItem>
                    <MenuItem value="32">Kerala</MenuItem>
                    <MenuItem value="06">Haryana</MenuItem>
                    <MenuItem value="10">Himachal Pradesh</MenuItem>
                    <MenuItem value="01">Jammu and Kashmir</MenuItem>
                    <MenuItem value="02">Himachal Pradesh</MenuItem>
                    <MenuItem value="03">Punjab</MenuItem>
                    <MenuItem value="04">Chandigarh</MenuItem>
                    <MenuItem value="05">Uttarakhand</MenuItem>
                    <MenuItem value="08">Rajasthan</MenuItem>
                    <MenuItem value="11">Tripura</MenuItem>
                    <MenuItem value="12">Manipur</MenuItem>
                    <MenuItem value="13">Mizoram</MenuItem>
                    <MenuItem value="14">Arunachal Pradesh</MenuItem>
                    <MenuItem value="15">Nagaland</MenuItem>
                    <MenuItem value="16">Meghalaya</MenuItem>
                    <MenuItem value="17">Assam</MenuItem>
                    <MenuItem value="18">West Bengal</MenuItem>
                    <MenuItem value="19">Jharkhand</MenuItem>
                    <MenuItem value="20">Odisha</MenuItem>
                    <MenuItem value="21">Chhattisgarh</MenuItem>
                    <MenuItem value="22">Madhya Pradesh</MenuItem>
                    <MenuItem value="23">Goa</MenuItem>
                    <MenuItem value="24">Daman and Diu</MenuItem>
                    <MenuItem value="25">Dadra and Nagar Haveli</MenuItem>
                    <MenuItem value="26">Maharashtra</MenuItem>
                    <MenuItem value="28">Andhra Pradesh</MenuItem>
                    <MenuItem value="30">Telangana</MenuItem>
                    <MenuItem value="31">Puducherry</MenuItem>
                    <MenuItem value="34">Lakshadweep</MenuItem>
                    <MenuItem value="35">Andaman and Nicobar Islands</MenuItem>
                    <MenuItem value="36">Ladakh</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={gstData?.isInterState || false}
                      onChange={(e) => handleFieldChange('isInterState', e.target.checked)}
                    />
                  }
                  label="Inter State Supply"
                />
              </Grid>

              {showAdvanced && (
                <>
                  <Grid item xs={12}>
                    <Divider />
                    <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
                      Advanced Settings
                    </Typography>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={gstData?.isReverseCharge || false}
                          onChange={handleReverseChargeToggle}
                        />
                      }
                      label="Reverse Charge"
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={gstData?.ecommerceOperator || false}
                          onChange={handleEcommerceOperatorToggle}
                        />
                      }
                      label="E-commerce Operator"
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="E-way Bill Number"
                      value={gstData?.ewayBillNumber || ''}
                      onChange={(e) => handleFieldChange('ewayBillNumber', e.target.value)}
                      placeholder="Optional"
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="E-way Bill Date"
                      type="date"
                      value={gstData?.ewayBillDate || ''}
                      onChange={(e) => handleFieldChange('ewayBillDate', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                </>
              )}
            </>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default QuickBillGSTPanel;
