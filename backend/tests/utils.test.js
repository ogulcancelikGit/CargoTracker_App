/**
 * Utility Functions Tests
 */

describe('Utility Functions', () => {
  describe('Date Formatting', () => {
    test('should format date to ISO string', () => {
      const date = new Date('2025-12-27');
      const isoString = date.toISOString();
      
      expect(isoString).toContain('2025-12-27');
      expect(isoString).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    test('should calculate days difference', () => {
      const date1 = new Date('2025-12-27');
      const date2 = new Date('2025-12-30');
      
      const diffTime = Math.abs(date2 - date1);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      expect(diffDays).toBe(3);
    });

    test('should add days to date', () => {
      const today = new Date('2025-12-27');
      const futureDate = new Date(today);
      futureDate.setDate(futureDate.getDate() + 5);
      
      expect(futureDate.getDate()).toBe(1); // Jan 1st
      expect(futureDate.getMonth()).toBe(0); // January
    });
  });

  describe('String Validation', () => {
    test('should validate tracking number length', () => {
      const validLengths = [12, 15, 20, 22];
      const trackingNumbers = [
        '123456789012',    // 12
        '123456789012345', // 15
        '12345678901234567890', // 20
        '9400111899563535134613' // 22
      ];

      trackingNumbers.forEach((num, idx) => {
        expect(num.length).toBe(validLengths[idx]);
      });
    });

    test('should remove whitespace from tracking number', () => {
      const tracking = '  9400 1118 9956 3535 1346 13  ';
      const cleaned = tracking.replace(/\s/g, '');
      
      expect(cleaned).toBe('9400111899563535134613');
      expect(cleaned).not.toContain(' ');
    });

    test('should validate alphanumeric tracking number', () => {
      const validTracking = '1Z999AA10123456784';
      const invalidTracking = 'INVALID@#$%';
      
      const alphanumericRegex = /^[A-Z0-9]+$/;
      
      expect(alphanumericRegex.test(validTracking)).toBe(true);
      expect(alphanumericRegex.test(invalidTracking)).toBe(false);
    });
  });

  describe('Array Operations', () => {
    test('should filter unique values', () => {
      const array = [1, 2, 2, 3, 3, 3, 4];
      const unique = [...new Set(array)];
      
      expect(unique).toEqual([1, 2, 3, 4]);
      expect(unique.length).toBe(4);
    });

    test('should sort checkpoints by date', () => {
      const checkpoints = [
        { checkpoint_time: '2025-12-27T10:00:00Z' },
        { checkpoint_time: '2025-12-26T10:00:00Z' },
        { checkpoint_time: '2025-12-28T10:00:00Z' }
      ];

      const sorted = checkpoints.sort((a, b) => 
        new Date(b.checkpoint_time) - new Date(a.checkpoint_time)
      );

      expect(sorted[0].checkpoint_time).toBe('2025-12-28T10:00:00Z');
      expect(sorted[2].checkpoint_time).toBe('2025-12-26T10:00:00Z');
    });

    test('should map status to display text', () => {
      const statusMap = {
        'in_transit': 'In Transit',
        'delivered': 'Delivered',
        'out_for_delivery': 'Out for Delivery'
      };

      expect(statusMap['in_transit']).toBe('In Transit');
      expect(statusMap['delivered']).toBe('Delivered');
    });
  });

  describe('Object Validation', () => {
    test('should validate user object structure', () => {
      const user = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      };

      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('name');
      expect(user).toHaveProperty('role');
      expect(['user', 'admin']).toContain(user.role);
    });

    test('should validate shipment object structure', () => {
      const shipment = {
        id: 1,
        user_id: 1,
        tracking_number: '9400111899563535134613',
        carrier: 'usps',
        status: 'delivered'
      };

      expect(shipment).toHaveProperty('tracking_number');
      expect(shipment.tracking_number.length).toBeGreaterThan(0);
      expect(['usps', 'fedex', 'ups', 'dhl']).toContain(shipment.carrier);
    });
  });

  describe('Error Handling', () => {
    test('should handle null values gracefully', () => {
      const value = null;
      const result = value || 'default';
      
      expect(result).toBe('default');
    });

    test('should handle undefined values gracefully', () => {
      const obj = {};
      const result = obj.nonExistent || 'default';
      
      expect(result).toBe('default');
    });

    test('should validate required fields', () => {
      const data = {
        email: 'test@example.com',
        name: 'Test'
      };

      const requiredFields = ['email', 'password', 'name'];
      const missingFields = requiredFields.filter(field => !data[field]);
      
      expect(missingFields).toContain('password');
      expect(missingFields.length).toBe(1);
    });
  });
});
