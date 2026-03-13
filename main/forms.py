from django import forms
from .models import DEPARTMENT_CHOICES, Student, Teacher, Subject


class StudentRegisterForm(forms.Form):
    roll_number = forms.CharField(
        max_length=100,
        label='Roll Number',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter Roll Number'})
    )
    name = forms.CharField(
        max_length=200,
        label='Full Name',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter Full Name'})
    )
    department = forms.ChoiceField(
        choices=DEPARTMENT_CHOICES,
        label='Department',
        widget=forms.Select(attrs={'class': 'form-select'})
    )
    password = forms.CharField(
        label='Password',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Enter Password'})
    )
    confirm_password = forms.CharField(
        label='Confirm Password',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Confirm Password'})
    )

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get('password')
        confirm_password = cleaned_data.get('confirm_password')
        if password and confirm_password and password != confirm_password:
            raise forms.ValidationError("Passwords do not match.")
        roll_number = cleaned_data.get('roll_number')
        if roll_number and Student.objects.filter(roll_number=roll_number).exists():
            raise forms.ValidationError("This Roll Number is already registered.")
        return cleaned_data


class StudentLoginForm(forms.Form):
    roll_number = forms.CharField(
        max_length=100,
        label='Roll Number',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter Roll Number'})
    )
    password = forms.CharField(
        label='Password',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Enter Password'})
    )


class TeacherLoginForm(forms.Form):
    username = forms.CharField(
        max_length=100,
        label='Username',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter Username'})
    )
    password = forms.CharField(
        label='Password',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Enter Password'})
    )


class AdminLoginForm(forms.Form):
    username = forms.CharField(
        max_length=100,
        label='Username',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter Username'})
    )
    password = forms.CharField(
        label='Password',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Enter Password'})
    )


class AddTeacherForm(forms.Form):
    username = forms.CharField(
        max_length=100,
        label='Username',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter Username'})
    )
    name = forms.CharField(
        max_length=200,
        label='Full Name',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter Full Name'})
    )
    password = forms.CharField(
        label='Password',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Enter Password'})
    )

    def clean_username(self):
        username = self.cleaned_data.get('username')
        if Teacher.objects.filter(username=username).exists():
            raise forms.ValidationError("This username is already taken.")
        return username


class AddSubjectForm(forms.Form):
    name = forms.CharField(
        max_length=200,
        label='Subject Name',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'e.g. Mathematics, Data Structures'})
    )


class ScheduleExamForm(forms.Form):
    exam_date = forms.DateField(
        label='Exam Date',
        widget=forms.DateInput(attrs={'class': 'form-control', 'type': 'date'})
    )
    exam_time = forms.TimeField(
        label='Exam Time',
        widget=forms.TimeInput(attrs={'class': 'form-control', 'type': 'time'})
    )
