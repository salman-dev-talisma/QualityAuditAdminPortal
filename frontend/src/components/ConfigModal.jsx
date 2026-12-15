import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, Grid, Typography, Box, IconButton, 
  Switch, FormControlLabel, CircularProgress,
  Stack
} from '@mui/material';
import { Add, RemoveCircleOutline } from '@mui/icons-material';

const ConfigModal = ({ open, isEdit, initialData, handleClose, handleSave, isSaving }) => {
  const [formData, setFormData] = useState({
    dbId: '',
    allowedUrls: [''],
    description: '',
    isActive: true,
    validFrom: '',
    validUntil: ''
  });

  const formatDateForInput = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  // Get local year, month, day
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

  useEffect(() => {
    if (open && initialData) {
      setFormData({
        dbId: initialData.DbId,
        allowedUrls: initialData.AllowedUrls?.length ? initialData.AllowedUrls : [''],
        description: initialData.Description || '',
        isActive: initialData.IsActive,
validFrom: formatDateForInput(initialData.ValidFrom),
        validUntil: formatDateForInput(initialData.ValidUntil)
      });
    } else if (open) {
      setFormData({ dbId: '', allowedUrls: [''], description: '', isActive: true, validFrom: '', validUntil: '' });
    }
  }, [open, initialData]);

  const handleChange = (f, v) => setFormData(p => ({ ...p, [f]: v }));
  const handleUrl = (i, v) => { const u = [...formData.allowedUrls]; u[i] = v; setFormData(p => ({ ...p, allowedUrls: u })); };
  const manageUrl = (action, i) => setFormData(p => ({ ...p, allowedUrls: action === 'add' ? [...p.allowedUrls, ''] : p.allowedUrls.filter((_, idx) => idx !== i) }));
  
  const onSaveClick = () => handleSave({ ...formData, allowedUrls: formData.allowedUrls.filter(u => u.trim() !== '') }, isEdit);

  return (
    <Dialog open={open} onClose={!isSaving ? handleClose : undefined} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}>
      <DialogTitle sx={{ fontWeight: 700, color: '#101828' }}>
        {isEdit ? `Edit: ${formData.dbId}` : 'New Configuration'}
      </DialogTitle>
        <DialogContent sx={{ overflowY: 'visible' }}>
        <Stack spacing={3} mt={0.5}>
            {/* DbId */}
            <Box>
                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>DbId (Customer)</Typography>
                <TextField fullWidth disabled={isEdit || isSaving} placeholder="Enter your Customer" value={formData.dbId} onChange={(e) => handleChange('dbId', e.target.value)} size="small" />
            </Box>
            <Box>
                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Allowed URLs</Typography>
                {formData.allowedUrls.map((url, i) => (
                <Box key={i} display="flex" gap={1} mb={1}>
                    <TextField fullWidth size="small" disabled={isSaving} placeholder="Enter your allowed here" value={url} onChange={(e) => handleUrl(i, e.target.value)} />
                    <IconButton color="error" onClick={() => manageUrl('remove', i)} disabled={isSaving || formData.allowedUrls.length === 1} size="small"><RemoveCircleOutline /></IconButton>
                </Box>
                ))}
                <Button 
                    startIcon={<Add />} 
                    size="small" 
                    onClick={() => manageUrl('add')} 
                    disabled={isSaving} 
                    variant="contained"
                    sx={{  fontSize: '12px', px: 1.5, minWidth: 'auto' }}
                >
                    Add URL
                </Button>
            </Box>

            <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Validity</Typography>
                <Grid container spacing={2}>
                    <Grid item xs={6}><TextField InputLabelProps={{ shrink: true }} label='Start Date' type="date" fullWidth disabled={isSaving} value={formData.validFrom} onChange={(e) => handleChange('validFrom', e.target.value)} size="small"  sx={{cursor:"pointer"}}/></Grid>
                    <Grid item xs={6}><TextField InputLabelProps={{ shrink: true }} label='End Date'  type="date" fullWidth disabled={isSaving} value={formData.validUntil} onChange={(e) => handleChange('validUntil', e.target.value)} size="small"  sx={{cursor:"pointer"}}/></Grid>
                </Grid>
            </Box>
            <Box>
                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Status</Typography>
                <FormControlLabel 
                    control={<Switch disabled={isSaving} checked={formData.isActive} onChange={(e) => handleChange('isActive', e.target.checked)} color="primary" />} 
                    label={<Typography fontSize="14px">{formData.isActive ? "Active" : "Disabled"}</Typography>} 
                />
            </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1, justifyContent: 'space-between' }}>
        <Button 
            onClick={onSaveClick} 
            variant="contained" 
            disabled={isSaving}
            fullWidth
            sx={{ minWidth: 100 }}
        >
          {isSaving ? <CircularProgress size={24} color='inherit' /> : 'Save Configuration'}
        </Button>
        <Button onClick={handleClose} variant='outlined' color="#344054" sx={{ minWidth:100 }} disabled={isSaving}>
            Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfigModal;