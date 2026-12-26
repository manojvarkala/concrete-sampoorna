
import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image, Font } from '@react-pdf/renderer';
import { CERTIFICATE_CONFIG } from '../../constants';

// Register fonts
// In a real scenario, you'd host these fonts or ensure they are available.
// For this example, we rely on standard fonts, but this shows how to add custom ones.
Font.register({
    family: 'Oswald',
    src: 'https://fonts.gstatic.com/s/oswald/v13/Y_TKV6o8WovbUd3m_X9aAA.ttf'
});
Font.register({
    family: 'Lato',
    src: 'https://fonts.gstatic.com/s/lato/v11/MDadn8DQ_3oT6kvnUq_2r_esZW2xOQ-xsNqO47m55DA.ttf'
});


const styles = StyleSheet.create({
  page: {
    backgroundColor: '#ffffff',
    color: '#000000',
    padding: 40,
    fontFamily: 'Lato',
  },
  container: {
    border: '10px solid #1d4ed8',
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: 30,
  },
  header: {
    textAlign: 'center',
  },
  logo: {
    width: 150,
    height: 50,
    marginBottom: 20,
    objectFit: 'contain',
    alignSelf: 'center'
  },
  title: {
    fontSize: 32,
    fontFamily: 'Oswald',
    textTransform: 'uppercase',
    color: '#1e40af',
  },
  subtitle: {
    fontSize: 18,
    marginTop: 10,
    color: '#374151',
  },
  body: {
    textAlign: 'center',
    marginVertical: 40,
  },
  certifiesText: {
    fontSize: 14,
    color: '#4b5563',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 15,
    color: '#1d4ed8',
    borderBottom: '2px solid #93c5fd',
    paddingBottom: 5,
  },
  achievementText: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 1.5,
  },
  examName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  signatureBlock: {
    textAlign: 'center',
    width: '40%',
  },
  signatureImage: {
    width: 150,
    height: 50,
    objectFit: 'contain',
    alignSelf: 'center',
    marginBottom: 5,
  },
  signatureLine: {
    borderTop: '1px solid #374151',
    marginTop: 5,
    paddingTop: 5,
  },
  signatureName: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  signatureTitle: {
    fontSize: 10,
    color: '#4b5563',
  }
});

interface CertificateProps {
  userName: string;
  examName: string;
  completionDate: string;
}

const Certificate: React.FC<CertificateProps> = ({ userName, examName, completionDate }) => (
  <Document title={`Certificate for ${userName}`}>
    <Page size="A4" orientation="landscape" style={styles.page}>
      <View style={styles.container}>
        <View style={styles.header}>
            <Image style={styles.logo} src={CERTIFICATE_CONFIG.logoUrl} />
            <Text style={styles.title}>Certificate of Achievement</Text>
            <Text style={styles.subtitle}>{CERTIFICATE_CONFIG.instituteName}</Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.certifiesText}>This is to certify that</Text>
          <Text style={styles.userName}>{userName}</Text>
          <Text style={styles.achievementText}>
            has successfully completed the Concrete QA/QC examination for
          </Text>
          <Text style={styles.examName}>{examName}</Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureLine}>{completionDate}</Text>
            <Text style={styles.signatureName}>Date of Issue</Text>
          </View>
          <View style={styles.signatureBlock}>
            <Image style={styles.signatureImage} src={CERTIFICATE_CONFIG.signatureUrl} />
            <Text style={styles.signatureLine}></Text>
            <Text style={styles.signatureName}>{CERTIFICATE_CONFIG.instituteHeadName}</Text>
            <Text style={styles.signatureTitle}>Founder, Concrete Sampoorna</Text>
          </View>
        </View>
      </View>
    </Page>
  </Document>
);

export default Certificate;
