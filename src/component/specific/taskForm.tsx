import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BoldText, RegularText, MediumText } from '../common/text';
import { CustomButton } from '../common/btn';
import { CustomTextInput } from '../common/textInput';
import { Ionicons } from '@expo/vector-icons';
import { Task, TaskFormData, CATEGORIES, PRIORITIES } from '../../type/index';

interface TaskFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (taskData: TaskFormData) => void;
  editTask?: Task | null;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  visible,
  onClose,
  onSubmit,
  editTask,
}) => {
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    priority: 'medium',
    category: 'Personal',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slideAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      slideAnim.setValue(0);
    }
  }, [visible]);

  useEffect(() => {
    if (editTask && visible) {
      setFormData({
        title: editTask.title,
        description: editTask.description,
        priority: editTask.priority,
        category: editTask.category,
        dueDate: editTask.dueDate,
      });
    } else if (!editTask) {
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        category: 'Personal',
      });
    }
    setErrors({});
  }, [editTask, visible]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    } else if (formData.description.trim().length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); 
      onSubmit({
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        category: formData.category,
        dueDate: formData.dueDate,
      });
      handleClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      category: 'Personal',
    });
    setErrors({});
    setIsSubmitting(false);
    onClose();
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData(prev => ({ ...prev, dueDate: selectedDate.toISOString() }));
    }
  };

  const clearDueDate = () => {
    setFormData(prev => ({ ...prev, dueDate: undefined }));
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderPrioritySelector = () => (
    <View style={styles.selectorContainer}>
      <MediumText size="sm" color="#374151" style={styles.sectionLabel}>
        Priority Level
      </MediumText>
      <View style={styles.priorityGrid}>
        {PRIORITIES.map((priority) => {
          const isSelected = formData.priority === priority.value;
          return (
            <TouchableOpacity
              key={priority.value}
              style={[
                styles.priorityButton,
                isSelected && {
                  backgroundColor: priority.color,
                  borderColor: priority.color,
                  shadowColor: priority.color,
                  shadowOpacity: 0.3,
                },
              ]}
              onPress={() => setFormData(prev => ({ ...prev, priority: priority.value }))}
            >
              <Ionicons
                name={priority.icon as any}
                size={18}
                color={isSelected ? '#ffffff' : priority.color}
              />
              <MediumText
                size="sm"
                color={isSelected ? '#ffffff' : priority.color}
                style={styles.priorityText}
              >
                {priority.label}
              </MediumText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderCategorySelector = () => (
    <View style={styles.selectorContainer}>
      <MediumText size="sm" color="#374151" style={styles.sectionLabel}>
        Category
      </MediumText>
      <View style={styles.categoryGrid}>
        {CATEGORIES.map((category) => {
          const isSelected = formData.category === category.value;
          return (
            <TouchableOpacity
              key={category.value}
              style={[
                styles.categoryButton,
                isSelected && {
                  backgroundColor: category.color,
                  borderColor: category.color,
                },
              ]}
              onPress={() => setFormData(prev => ({ ...prev, category: category.value }))}
            >
              <Ionicons
                name={category.icon as any}
                size={20}
                color={isSelected ? '#ffffff' : category.color}
              />
              <RegularText
                size="xs"
                color={isSelected ? '#ffffff' : category.color}
                style={styles.categoryText}
              >
                {category.value}
              </RegularText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderDateSelector = () => (
    <View style={styles.selectorContainer}>
      <MediumText size="sm" color="#374151" style={styles.sectionLabel}>
        Due Date (Optional)
      </MediumText>
      <TouchableOpacity
        style={styles.dateSelector}
        onPress={() => setShowDatePicker(true)}
      >
        <View style={styles.dateSelectorContent}>
          <Ionicons name="calendar-outline" size={20} color="#6366f1" />
          <RegularText size="sm" color="#374151" style={styles.dateText}>
            {formData.dueDate ? formatDate(formData.dueDate) : 'Select due date'}
          </RegularText>
        </View>
        {formData.dueDate && (
          <TouchableOpacity onPress={clearDueDate} style={styles.clearDateButton}>
            <Ionicons name="close-circle" size={20} color="#ef4444" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="none"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <LinearGradient
        colors={['#f8fafc', '#f1f5f9']}
        style={styles.container}
      >
        <Animated.View
          style={[
            styles.content,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1000, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            {/* Header */}
            <BlurView intensity={100} tint="light" style={styles.header}>
              <View style={styles.headerContent}>
                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="#374151" />
                </TouchableOpacity>
                
                <View style={styles.headerTextContainer}>
                  <BoldText size="lg" color="#1f2937" style={styles.headerTitle}>
                    {editTask ? 'Edit Task' : 'Create New Task'}
                  </BoldText>
                  <RegularText size="sm" color="#6b7280">
                    {editTask ? 'Update task details' : 'Add a new task to your list'}
                  </RegularText>
                </View>
                
                <View style={styles.headerPlaceholder} />
              </View>
            </BlurView>

            {/* Form Content */}
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Title Input */}
              <CustomTextInput
                label="Task Title"
                placeholder="What needs to be done?"
                value={formData.title}
                onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                error={errors.title}
                maxLength={100}
                showCharCount
                required
                leftIcon="create-outline"
              />

              {/* Description Input */}
              <CustomTextInput
                label="Description"
                placeholder="Provide more details about this task..."
                value={formData.description}
                onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                error={errors.description}
                multiline
                maxLength={500}
                showCharCount
                required
                leftIcon="document-text-outline"
                hint="Be specific about what you want to accomplish"
              />

              {/* Priority Selector */}
              {renderPrioritySelector()}

              {/* Category Selector */}
              {renderCategorySelector()}

              {/* Date Selector */}
              {renderDateSelector()}

              {/* Form Summary */}
              <View style={styles.summaryContainer}>
                <BoldText size="sm" color="#374151" style={styles.summaryTitle}>
                  Task Preview
                </BoldText>
                <View style={styles.summaryContent}>
                  <View style={styles.summaryRow}>
                    <RegularText size="xs" color="#6b7280">Priority:</RegularText>
                    <View style={styles.summaryPriority}>
                      <Ionicons
                        name={PRIORITIES.find(p => p.value === formData.priority)?.icon as any}
                        size={12}
                        color={PRIORITIES.find(p => p.value === formData.priority)?.color}
                      />
                      <RegularText size="xs" color="#374151">
                        {PRIORITIES.find(p => p.value === formData.priority)?.label}
                      </RegularText>
                    </View>
                  </View>
                  
                  <View style={styles.summaryRow}>
                    <RegularText size="xs" color="#6b7280">Category:</RegularText>
                    <View style={styles.summaryCategory}>
                      <Ionicons
                        name={CATEGORIES.find(c => c.value === formData.category)?.icon as any}
                        size={12}
                        color={CATEGORIES.find(c => c.value === formData.category)?.color}
                      />
                      <RegularText size="xs" color="#374151">
                        {formData.category}
                      </RegularText>
                    </View>
                  </View>
                  
                  {formData.dueDate && (
                    <View style={styles.summaryRow}>
                      <RegularText size="xs" color="#6b7280">Due:</RegularText>
                      <RegularText size="xs" color="#374151">
                        {formatDate(formData.dueDate)}
                      </RegularText>
                    </View>
                  )}
                </View>
              </View>
            </ScrollView>

            {/* Footer */}
            <BlurView intensity={100} tint="light" style={styles.footer}>
              <View style={styles.buttonContainer}>
                <CustomButton
                  title="Cancel"
                  variant="ghost"
                  onPress={handleClose}
                  style={styles.cancelButton}
                  disabled={isSubmitting}
                />
                <CustomButton
                  title={editTask ? 'Update Task' : 'Create Task'}
                  onPress={handleSubmit}
                  style={styles.submitButton}
                  loading={isSubmitting}
                  icon={editTask ? 'checkmark' : 'add'}
                />
              </View>
            </BlurView>

            {/* Date Picker */}
            {showDatePicker && (
              <DateTimePicker
                value={formData.dueDate ? new Date(formData.dueDate) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
          </KeyboardAvoidingView>
        </Animated.View>
      </LinearGradient>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(229, 231, 235, 0.5)',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    paddingTop: hp('6%'),
    paddingBottom: hp('2%'),
  },
  closeButton: {
    width: wp('12%'),
    height: wp('12%'),
    borderRadius: wp('6%'),
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    marginBottom: hp('0.5%'),
  },
  headerPlaceholder: {
    width: wp('12%'),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp('5%'),
    paddingTop: hp('2%'),
    paddingBottom: hp('4%'),
  },
  selectorContainer: {
    marginBottom: hp('3%'),
  },
  sectionLabel: {
    marginBottom: hp('1.2%'),
    fontWeight: '600',
  },
  priorityGrid: {
    flexDirection: 'row',
    gap: wp('2%'),
  },
  priorityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('3%'),
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: wp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  priorityText: {
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp('2%'),
  },
  categoryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp('1.2%'),
    paddingHorizontal: wp('3%'),
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: hp('0.5%'),
    minWidth: wp('25%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('4%'),
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateSelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('3%'),
  },
  dateText: {
    fontWeight: '500',
  },
  clearDateButton: {
    padding: wp('1%'),
  },
  summaryContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: wp('4%'),
    marginTop: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryTitle: {
    marginBottom: hp('1%'),
  },
  summaryContent: {
    gap: hp('0.8%'),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryPriority: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1%'),
  },
  summaryCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1%'),
  },
  footer: {
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    borderTopWidth: 1,
    borderTopColor: 'rgba(229, 231, 235, 0.5)',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: wp('3%'),
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});