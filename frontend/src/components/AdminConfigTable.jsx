import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Box, Card, Typography, TextField, InputAdornment, 
  Stack, IconButton, Snackbar, Alert, Button, 
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress
} from '@mui/material';
import { 
  Search, Close, Add, Refresh, 
  WarningAmber
} from '@mui/icons-material';
import CustomTable from './CustomTable'; 
import ConfigModal from './ConfigModal';
import api from '../services/api';

const AdminConfigTable = () => {
  const [query, setQuery] = useState({
    search: '',
    sortField: 'createdon',
    sortOrder: 'desc',
    page: 1,
    pageSize: 10
  });
  
  const [searchInput, setSearchInput] = useState('');
  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false); 
  const [deleteLoading, setDeleteLoading] = useState(false); 
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ open: false, msg: '', type: 'success' });
  
  const [modal, setModal] = useState({ open: false, isEdit: false, data: null });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    const handler = setTimeout(() => {
      setQuery(prev => ({ ...prev, search: searchInput, page: 1 }));
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput]);

const fetchData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    
    try {
      const result = await api.getConfigs(query, signal);
      
      setData({ 
        items: result.Items || [], 
        total: result.TotalCount || 0 
      });

    } catch (err) {
      if (err.name === 'AbortError') return; 
      console.error(err);
      setError('Failed to load data. Please try again.');
      setData({ items: [], total: 0 });
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  const handleSort = (field) => {
    setQuery(prev => ({
      ...prev,
      sortField: field,
      sortOrder: prev.sortField === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
      page: 1
    }));
  };

  const onDeleteClick = (dbId) => {
    setDeleteConfirm({ open: true, id: dbId });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm.id) return;
    setDeleteLoading(true);
    try {
      await api.deleteConfig(deleteConfirm.id);
      setToast({ open: true, msg: 'Deleted successfully', type: 'success' });
      setDeleteConfirm({ open: false, id: null }); 
      
      const controller = new AbortController();
      fetchData(controller.signal);
    } catch (e) {
      setToast({ open: true, msg: e.message, type: 'error' });
    } finally {
        setDeleteLoading(false);
    }
  };

  const handleSave = async (formData, isEdit) => {
    setSaveLoading(true); 
    try {
      if (isEdit) {
        await api.updateConfig(formData);
      } else {
        await api.createConfig(formData);
      }

      setToast({ open: true, msg: `Configuration ${isEdit ? 'updated' : 'created'} successfully`, type: 'success' });
      setModal({ open: false, isEdit: false, data: null });
      
      const controller = new AbortController();
      fetchData(controller.signal);
    } catch (e) {
      setToast({ open: true, msg: e.message, type: 'error' });
    }finally{
        setSaveLoading(false)
    }
  };

  const tableProps = useMemo(() => ({
    data: data.items,
    loading,
    page: query.page,
    pageSize: query.pageSize,
    total: data.total,
    sortField: query.sortField,
    sortOrder: query.sortOrder,
    onPageChange: (newPage) => setQuery(prev => ({ ...prev, page: newPage })),
    onSort: handleSort,
    onEdit: (item) => setModal({ open: true, isEdit: true, data: item }),
    onDelete: onDeleteClick
  }), [data, loading, query]);

  return (
    <Box sx={{ p: 4, maxWidth: '80%', margin: '0 auto' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="#101828">
            Environment Configurations
          </Typography>
          <Typography variant="body1" color="#667085" mt={1}>
            Manage authorized DbIds and access URLs
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={() => setModal({ open: true, isEdit: false, data: null })}
          sx={{ px:2.5, py:1  }}
        >
          New Configuration
        </Button>
      </Stack>

      <Card elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #EAECF0', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)' }}>
        <Stack direction="row" justifyContent="space-between" mb={3}>
           <Typography variant="h6" fontWeight={600} color="#101828">All Configurations</Typography>
           <TextField
            placeholder="Search DbId..."
            size="small"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={{
              width: 300,
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                '&.Mui-focused': { boxShadow: '0px 0px 0px 4px #F2F4F7', '& fieldset': { borderColor: '#98A2B3' } }
              }
            }}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Search sx={{ color: '#667085' }} /></InputAdornment>,
              endAdornment: searchInput && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchInput('')}><Close fontSize="small" /></IconButton>
                </InputAdornment>
              )
            }}
          />
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <CustomTable {...tableProps} />
      </Card>
      <ConfigModal 
        open={modal.open}
        isEdit={modal.isEdit}
        initialData={modal.data}
        isSaving={saveLoading}
        handleClose={() => setModal({ open: false, isEdit: false, data: null })}
        handleSave={handleSave}
      />

      <Snackbar 
        open={toast.open} 
        autoHideDuration={4000} 
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.type} variant="filled">{toast.msg}</Alert>
      </Snackbar>

      <Dialog 
        open={deleteConfirm.open} 
        onClose={() => !deleteLoading && setDeleteConfirm({ open: false, id: null })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#D92D20' }}>
            <WarningAmber /> Confirm Deletion
        </DialogTitle>
        <DialogContent>
            <DialogContentText color="#344054">
                Are you sure you want to delete the configuration for <strong>{deleteConfirm.id}</strong>? 
                This action cannot be undone.
            </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
            <Button 
                onClick={() => setDeleteConfirm({ open: false, id: null })} 
                color="inherit" 
                disabled={deleteLoading}
                sx={{ textTransform: 'none' }}
            >
                Cancel
            </Button>
            <Button 
                onClick={handleConfirmDelete} 
                variant="contained" 
                color="error"
                disabled={deleteLoading}
                sx={{ textTransform: 'none', minWidth: 100 }}
            >
                {deleteLoading ? <CircularProgress size={24} sx={{ color: 'inherit' }} /> : 'Delete'}
            </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminConfigTable;